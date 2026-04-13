/** Arrange template pages onto printer sheets with crop marks. */

import type { SheetSpec } from "../specs/sheet-presets.js";
import type { PageSpec } from "../specs/page-spec.js";
import { baseCss, wrapHtmlDocument } from "../engine/html-engine.js";

export interface SheetLayoutConfig {
  sheet: SheetSpec;
  printerMarginMm: number;
  autoRotate: boolean;
  cutMarkLengthMm: number;
  cutMarkOffsetMm: number;
  showDashedLines: boolean;
}

export interface ArrangementResult {
  cols: number;
  rows: number;
  rotated: boolean;
  templateWidth: number;
  templateHeight: number;
  offsetX: number;
  offsetY: number;
  pagesPerSheet: number;
}

export function computeArrangement(
  sheet: SheetSpec,
  templateWidth: number,
  templateHeight: number,
  printerMarginMm: number,
  autoRotate: boolean,
): ArrangementResult {
  if (templateWidth <= 0 || templateHeight <= 0) {
    throw new Error(`Template dimensions must be positive (got ${templateWidth}x${templateHeight}mm)`);
  }
  const printableW = sheet.width - 2 * printerMarginMm;
  const printableH = sheet.height - 2 * printerMarginMm;

  // Natural orientation
  const natCols = Math.floor(printableW / templateWidth);
  const natRows = Math.floor(printableH / templateHeight);
  const natFit = natCols * natRows;

  // Rotated orientation (swap template dimensions)
  let rotCols = 0;
  let rotRows = 0;
  let rotFit = 0;
  if (autoRotate) {
    rotCols = Math.floor(printableW / templateHeight);
    rotRows = Math.floor(printableH / templateWidth);
    rotFit = rotCols * rotRows;
  }

  // Pick whichever fits more (prefer non-rotated on tie)
  const useRotated = rotFit > natFit;

  const cols = useRotated ? rotCols : natCols;
  const rows = useRotated ? rotRows : natRows;
  const effW = useRotated ? templateHeight : templateWidth;
  const effH = useRotated ? templateWidth : templateHeight;

  // Center the grid on the printable area
  const offsetX = printerMarginMm + (printableW - cols * effW) / 2;
  const offsetY = printerMarginMm + (printableH - rows * effH) / 2;

  return {
    cols,
    rows,
    rotated: useRotated,
    templateWidth: effW,
    templateHeight: effH,
    offsetX,
    offsetY,
    pagesPerSheet: cols * rows,
  };
}

function generateCropMarksSvg(
  arrangement: ArrangementResult,
  config: SheetLayoutConfig,
): string {
  const { cols, rows, templateWidth, templateHeight, offsetX, offsetY } = arrangement;
  const markLen = config.cutMarkLengthMm;
  const gap = config.cutMarkOffsetMm;

  const lines: string[] = [];

  // Draw corner crop marks for the grid boundary
  for (let r = 0; r <= rows; r++) {
    for (let c = 0; c <= cols; c++) {
      const cx = offsetX + c * templateWidth;
      const cy = offsetY + r * templateHeight;

      // Horizontal marks
      // Left of corner
      if (c > 0) {
        lines.push(
          `<line x1="${(cx - gap).toFixed(2)}mm" y1="${cy.toFixed(2)}mm" ` +
          `x2="${(cx - gap - markLen).toFixed(2)}mm" y2="${cy.toFixed(2)}mm"/>`,
        );
      }
      // Right of corner
      if (c < cols) {
        lines.push(
          `<line x1="${(cx + gap).toFixed(2)}mm" y1="${cy.toFixed(2)}mm" ` +
          `x2="${(cx + gap + markLen).toFixed(2)}mm" y2="${cy.toFixed(2)}mm"/>`,
        );
      }

      // Vertical marks
      // Above corner
      if (r > 0) {
        lines.push(
          `<line x1="${cx.toFixed(2)}mm" y1="${(cy - gap).toFixed(2)}mm" ` +
          `x2="${cx.toFixed(2)}mm" y2="${(cy - gap - markLen).toFixed(2)}mm"/>`,
        );
      }
      // Below corner
      if (r < rows) {
        lines.push(
          `<line x1="${cx.toFixed(2)}mm" y1="${(cy + gap).toFixed(2)}mm" ` +
          `x2="${cx.toFixed(2)}mm" y2="${(cy + gap + markLen).toFixed(2)}mm"/>`,
        );
      }
    }
  }

  const cropMarksGroup = lines.length > 0
    ? `<g stroke="#000" stroke-width="0.25pt" fill="none">\n${lines.join("\n")}\n</g>`
    : "";

  // Dashed cut lines between adjacent cells
  const dashedLines: string[] = [];
  if (config.showDashedLines) {
    // Vertical cut lines (between columns)
    for (let c = 1; c < cols; c++) {
      const x = offsetX + c * templateWidth;
      const y1 = offsetY;
      const y2 = offsetY + rows * templateHeight;
      dashedLines.push(
        `<line x1="${x.toFixed(2)}mm" y1="${y1.toFixed(2)}mm" ` +
        `x2="${x.toFixed(2)}mm" y2="${y2.toFixed(2)}mm"/>`,
      );
    }
    // Horizontal cut lines (between rows)
    for (let r = 1; r < rows; r++) {
      const y = offsetY + r * templateHeight;
      const x1 = offsetX;
      const x2 = offsetX + cols * templateWidth;
      dashedLines.push(
        `<line x1="${x1.toFixed(2)}mm" y1="${y.toFixed(2)}mm" ` +
        `x2="${x2.toFixed(2)}mm" y2="${y.toFixed(2)}mm"/>`,
      );
    }
  }

  const dashedGroup = dashedLines.length > 0
    ? `<g stroke="#999" stroke-width="0.2pt" stroke-dasharray="2,2" fill="none">\n${dashedLines.join("\n")}\n</g>`
    : "";

  return (
    `<svg class="crop-marks" xmlns="http://www.w3.org/2000/svg" ` +
    `style="position:absolute;top:0;left:0;width:100%;height:100%;pointer-events:none;">\n` +
    `${cropMarksGroup}\n${dashedGroup}\n</svg>`
  );
}

export function arrangeOnSheets(
  templatePageHtmls: string[],
  templateSpec: PageSpec,
  config: SheetLayoutConfig,
): string {
  const arrangement = computeArrangement(
    config.sheet,
    templateSpec.width,
    templateSpec.height,
    config.printerMarginMm,
    config.autoRotate,
  );

  const { cols, rows, rotated, templateWidth, templateHeight, offsetX, offsetY, pagesPerSheet } = arrangement;

  if (pagesPerSheet === 0) {
    throw new Error(
      `Template (${templateSpec.width}x${templateSpec.height}mm) does not fit on ` +
      `sheet ${config.sheet.name} (${config.sheet.width}x${config.sheet.height}mm) ` +
      `with ${config.printerMarginMm}mm printer margins`,
    );
  }

  const cropMarksSvg = generateCropMarksSvg(arrangement, config);

  // Build sheets
  const sheetHtmls: string[] = [];
  for (let i = 0; i < templatePageHtmls.length; i += pagesPerSheet) {
    const chunk = templatePageHtmls.slice(i, i + pagesPerSheet);
    const cellHtmls: string[] = [];

    for (let idx = 0; idx < chunk.length; idx++) {
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      const cellX = offsetX + col * templateWidth;
      const cellY = offsetY + row * templateHeight;

      if (rotated) {
        // When rotated, the template's natural width becomes the cell height
        // and natural height becomes the cell width.
        // We position a container at the cell, then rotate the page inside it.
        const cellStyle =
          `position:absolute; ` +
          `left:${cellX.toFixed(2)}mm; top:${cellY.toFixed(2)}mm; ` +
          `width:${templateWidth.toFixed(2)}mm; height:${templateHeight.toFixed(2)}mm; ` +
          `overflow:hidden;`;

        // The page inside needs to be rotated 90deg.
        // Original page: width=templateSpec.width, height=templateSpec.height
        // After rotation: it occupies templateSpec.height (now cell width) x templateSpec.width (now cell height)
        const innerStyle =
          `transform: rotate(90deg); ` +
          `transform-origin: top left; ` +
          `position: absolute; ` +
          `left: ${templateWidth.toFixed(2)}mm; top: 0mm;`;

        cellHtmls.push(
          `<div class="sheet-cell" style="${cellStyle}">` +
          `<div style="${innerStyle}">\n${chunk[idx]}\n</div></div>`,
        );
      } else {
        const cellStyle =
          `position:absolute; ` +
          `left:${cellX.toFixed(2)}mm; top:${cellY.toFixed(2)}mm; ` +
          `width:${templateWidth.toFixed(2)}mm; height:${templateHeight.toFixed(2)}mm; ` +
          `overflow:hidden;`;

        cellHtmls.push(
          `<div class="sheet-cell" style="${cellStyle}">\n${chunk[idx]}\n</div>`,
        );
      }
    }

    sheetHtmls.push(
      `<div class="sheet">\n${cellHtmls.join("\n")}\n${cropMarksSvg}\n</div>`,
    );
  }

  return buildSheetDocument(sheetHtmls, config.sheet);
}

function buildSheetDocument(sheetHtmls: string[], sheet: SheetSpec): string {
  const w = sheet.width;
  const h = sheet.height;

  const css = `${baseCss()}
@page { size: ${w}mm ${h}mm; margin: 0; }
@media print {
  body { margin: 0; }
  .sheet { page-break-after: always; }
  .sheet:last-child { page-break-after: auto; }
}
.sheet {
  width: ${w}mm;
  height: ${h}mm;
  position: relative;
  overflow: hidden;
  background: white;
  margin: 10px auto;
  box-shadow: 0 1px 4px rgba(0,0,0,0.15);
}
@media print {
  .sheet {
    margin: 0;
    box-shadow: none;
  }
}
.sheet-cell {
  position: absolute;
  overflow: hidden;
}
.sheet .page {
  margin: 0 !important;
  box-shadow: none !important;
  position: relative;
}`;

  return wrapHtmlDocument("PromptPage Template - Sheet Layout", css, sheetHtmls.join("\n"));
}
