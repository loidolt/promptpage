/** HTML/CSS rendering engine -- builds self-contained printable HTML pages. */

import { Rect, PT_TO_MM, safeArea, type PageSpec } from "../specs/page-spec.js";

export function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** Shared CSS reset and base styles used by both page and sheet documents. */
export function baseCss(): string {
  return `
* { margin: 0; padding: 0; box-sizing: border-box; }
body {
  margin: 0;
  padding: 0;
  background: #f0f0f0;
  font-family: Helvetica, Arial, sans-serif;
}
.zone {
  position: absolute;
  overflow: hidden;
}`;
}

/** Wrap body HTML in a full HTML document with the given title and CSS. */
export function wrapHtmlDocument(title: string, css: string, bodyHtml: string): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<style>
${css}
</style>
</head>
<body>
${bodyHtml}
</body>
</html>`;
}

export function buildDocument(
  pagesHtml: string[],
  spec: PageSpec,
  extraCss: string = "",
): string {
  const w = spec.width;
  const h = spec.height;

  const css = `${baseCss()}
@page { size: ${w}mm ${h}mm; margin: 0; }
@media print {
  body { margin: 0; }
  .page { page-break-after: always; }
  .page:last-child { page-break-after: auto; }
}
.page {
  width: ${w}mm;
  height: ${h}mm;
  position: relative;
  overflow: hidden;
  background: white;
  margin: 10px auto;
  box-shadow: 0 1px 4px rgba(0,0,0,0.15);
}
@media print {
  .page {
    margin: 0;
    box-shadow: none;
  }
}
${extraCss}`;

  return wrapHtmlDocument("PromptPage Template", css, pagesHtml.join("\n"));
}

export function zoneDiv(rect: Rect, content: string, className: string = "zone"): string {
  return (
    `<div class="${className}" style="` +
    `left:${rect.x.toFixed(2)}mm; top:${rect.y.toFixed(2)}mm; ` +
    `width:${rect.width.toFixed(2)}mm; height:${rect.height.toFixed(2)}mm;` +
    `">\n${content}\n</div>`
  );
}

export function buildPage(
  spec: PageSpec,
  zoneFragments: [Rect, string][],
  decorationFragments?: [Rect, string][],
  pageNumberHtml: string = "",
): string {
  const parts: string[] = ['<div class="page">'];

  if (decorationFragments) {
    for (const [rect, htmlContent] of decorationFragments) {
      parts.push(zoneDiv(rect, htmlContent));
    }
  }

  for (const [rect, htmlContent] of zoneFragments) {
    parts.push(zoneDiv(rect, htmlContent));
  }

  if (pageNumberHtml) {
    parts.push(pageNumberHtml);
  }

  parts.push("</div>");
  return parts.join("\n");
}

export function renderPageNumber(
  spec: PageSpec,
  config: Record<string, unknown>,
  pageNum: number,
  totalPages: number,
): string {
  if (!config || !config.enabled) return "";

  const fmt = (config.format as string) ?? "{n}";
  const text = fmt.replace("{n}", String(pageNum)).replace("{total}", String(totalPages));
  const fontSize = (config.font_size as number) ?? 7;
  const color = (config.color as string) ?? "#999999";
  const align = (config.align as string) ?? "center";
  const font = (config.font as string) ?? "Helvetica";

  const sa = safeArea(spec);
  const pnHeight = fontSize * PT_TO_MM + 2;
  const pnRect = new Rect(sa.x, sa.bottom - pnHeight, sa.width, pnHeight);

  const textAlign = ({ left: "left", center: "center", right: "right" } as Record<string, string>)[align] ?? "center";
  const justify = ({ left: "flex-start", center: "center", right: "flex-end" } as Record<string, string>)[align] ?? "center";

  const inner =
    `<div style="width:100%; height:100%; display:flex; align-items:flex-end; ` +
    `justify-content:${justify}; font-size:${fontSize}pt; color:${color}; ` +
    `font-family:${font}, Arial, sans-serif;">` +
    `<span>${escapeHtml(text)}</span></div>`;

  return zoneDiv(pnRect, inner);
}
