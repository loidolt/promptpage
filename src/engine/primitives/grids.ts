/** Grid and line HTML primitives using CSS gradients and inline SVG. */

import { Rect, PT_TO_MM } from "../../specs/page-spec.js";
import { registerPrimitive } from "../registry.js";

function uid(): string {
  return `p${Math.random().toString(36).slice(2, 8)}`;
}

registerPrimitive("ruled_lines", (rect: Rect, p: Record<string, unknown>): string => {
  const spacingMm = (p.spacing_mm as number) ?? 7.0;
  const color = (p.color as string) ?? "#CCCCCC";
  const weight = (p.weight as number) ?? 0.3;
  const style = (p.style as string) ?? "solid";

  const weightMm = weight * PT_TO_MM;

  if (style === "dashed") {
    const lines: string[] = [];
    let y = spacingMm;
    while (y <= rect.height) {
      lines.push(
        `<line x1="0" y1="${y}mm" x2="${rect.width}mm" y2="${y}mm" ` +
        `stroke="${color}" stroke-width="${weight}pt" stroke-dasharray="4,2"/>`,
      );
      y += spacingMm;
    }
    return (
      `<svg style="position:absolute;inset:0;width:100%;height:100%;" ` +
      `xmlns="http://www.w3.org/2000/svg">${lines.join("")}</svg>`
    );
  }

  return (
    `<div style="position:absolute; inset:0; ` +
    `background: repeating-linear-gradient(` +
    `to bottom, ` +
    `transparent, ` +
    `transparent calc(${spacingMm}mm - ${weightMm.toFixed(3)}mm), ` +
    `${color} calc(${spacingMm}mm - ${weightMm.toFixed(3)}mm), ` +
    `${color} ${spacingMm}mm); ` +
    `background-position: 0 0;"></div>`
  );
});

registerPrimitive("dot_grid", (rect: Rect, p: Record<string, unknown>): string => {
  const spacingMm = (p.spacing_mm as number) ?? 5.0;
  const dotRadius = (p.dot_radius as number) ?? 0.3;
  const color = (p.color as string) ?? "#BBBBBB";
  const id = uid();

  return (
    `<svg style="position:absolute;inset:0;width:100%;height:100%;" ` +
    `xmlns="http://www.w3.org/2000/svg">` +
    `<defs><pattern id="dots-${id}" x="0" y="0" ` +
    `width="${spacingMm}mm" height="${spacingMm}mm" patternUnits="userSpaceOnUse">` +
    `<circle cx="${spacingMm / 2}mm" cy="${spacingMm / 2}mm" ` +
    `r="${dotRadius}mm" fill="${color}"/>` +
    `</pattern></defs>` +
    `<rect width="100%" height="100%" fill="url(#dots-${id})"/>` +
    `</svg>`
  );
});

registerPrimitive("graph_grid", (rect: Rect, p: Record<string, unknown>): string => {
  const spacingMm = (p.spacing_mm as number) ?? 5.0;
  const color = (p.color as string) ?? "#CCCCCC";
  const weight = (p.weight as number) ?? 0.2;
  const majorEvery = p.major_every as number | null | undefined;
  const majorColor = (p.major_color as string | null | undefined) ?? color;
  const majorWeight = (p.major_weight as number) ?? 0.5;

  const weightMm = weight * PT_TO_MM;

  let result =
    `<div style="position:absolute; inset:0; ` +
    `background: ` +
    `repeating-linear-gradient(to right, ${color}, ${color} ${weightMm.toFixed(3)}mm, ` +
    `transparent ${weightMm.toFixed(3)}mm, transparent ${spacingMm}mm), ` +
    `repeating-linear-gradient(to bottom, ${color}, ${color} ${weightMm.toFixed(3)}mm, ` +
    `transparent ${weightMm.toFixed(3)}mm, transparent ${spacingMm}mm);"></div>`;

  if (majorEvery && majorEvery > 0) {
    const mc = majorColor!;
    const majorSpacing = spacingMm * majorEvery;
    const lines: string[] = [];

    let x = majorSpacing;
    while (x <= rect.width) {
      lines.push(
        `<line x1="${x}mm" y1="0" x2="${x}mm" y2="${rect.height}mm" ` +
        `stroke="${mc}" stroke-width="${majorWeight}pt"/>`,
      );
      x += majorSpacing;
    }

    let y = majorSpacing;
    while (y <= rect.height) {
      lines.push(
        `<line x1="0" y1="${y}mm" x2="${rect.width}mm" y2="${y}mm" ` +
        `stroke="${mc}" stroke-width="${majorWeight}pt"/>`,
      );
      y += majorSpacing;
    }

    if (lines.length > 0) {
      result +=
        `\n<svg style="position:absolute;inset:0;width:100%;height:100%;" ` +
        `xmlns="http://www.w3.org/2000/svg">${lines.join("")}</svg>`;
    }
  }

  return result;
});

registerPrimitive("isometric_grid", (rect: Rect, p: Record<string, unknown>): string => {
  const spacingMm = (p.spacing_mm as number) ?? 5.0;
  const color = (p.color as string) ?? "#CCCCCC";
  const weight = (p.weight as number) ?? 0.2;

  const rowHeight = spacingMm * Math.sin((Math.PI / 180) * 60);
  const lines: string[] = [];
  const tan60 = Math.tan((Math.PI / 180) * 60);

  // Lines at 60 degrees
  let yStart = 0;
  while (yStart <= rect.height + rect.width) {
    let x1 = 0, y1 = yStart;
    let x2 = yStart < rect.height ? (rect.height - yStart) / tan60 : 0;
    let y2 = rect.height;
    if (y1 < 0) {
      x1 = -yStart / tan60;
      y1 = 0;
    }
    lines.push(
      `<line x1="${x1.toFixed(2)}mm" y1="${y1.toFixed(2)}mm" ` +
      `x2="${Math.min(x2, rect.width).toFixed(2)}mm" y2="${Math.min(y2, rect.height).toFixed(2)}mm" ` +
      `stroke="${color}" stroke-width="${weight}pt"/>`,
    );
    yStart += rowHeight;
  }

  // Lines at 120 degrees
  yStart = 0;
  while (yStart <= rect.height + rect.width) {
    let x1 = rect.width, y1 = yStart;
    let x2 = rect.width - (rect.height - yStart) / tan60;
    let y2 = rect.height;
    if (y1 < 0) {
      x1 = rect.width + yStart / tan60;
      y1 = 0;
    }
    lines.push(
      `<line x1="${x1.toFixed(2)}mm" y1="${y1.toFixed(2)}mm" ` +
      `x2="${Math.max(x2, 0).toFixed(2)}mm" y2="${Math.min(y2, rect.height).toFixed(2)}mm" ` +
      `stroke="${color}" stroke-width="${weight}pt"/>`,
    );
    yStart += rowHeight;
  }

  // Horizontal lines
  let y = 0;
  while (y <= rect.height) {
    lines.push(
      `<line x1="0" y1="${y.toFixed(2)}mm" x2="${rect.width}mm" y2="${y.toFixed(2)}mm" ` +
      `stroke="${color}" stroke-width="${weight}pt"/>`,
    );
    y += rowHeight;
  }

  return (
    `<svg style="position:absolute;inset:0;width:100%;height:100%;" ` +
    `xmlns="http://www.w3.org/2000/svg">${lines.join("")}</svg>`
  );
});

registerPrimitive("hex_grid", (rect: Rect, p: Record<string, unknown>): string => {
  const spacingMm = (p.spacing_mm as number) ?? 8.0;
  const color = (p.color as string) ?? "#CCCCCC";
  const weight = (p.weight as number) ?? 0.2;

  const size = spacingMm / 2;
  const hexH = size * Math.sqrt(3);
  const colStep = size * 1.5;
  const rowStep = hexH;

  const hexagons: string[] = [];
  let col = 0;
  let cx = size;

  while (cx - size <= rect.width) {
    const offsetY = col % 2 === 1 ? hexH / 2 : 0;
    let cy = hexH / 2 + offsetY;

    while (cy - hexH / 2 <= rect.height) {
      const points: string[] = [];
      for (let i = 0; i < 6; i++) {
        const angle = (Math.PI / 180) * (60 * i);
        const px = cx + size * Math.cos(angle);
        const py = cy + size * Math.sin(angle);
        points.push(`${px.toFixed(2)}mm,${py.toFixed(2)}mm`);
      }
      hexagons.push(
        `<polygon points="${points.join(" ")}" ` +
        `fill="none" stroke="${color}" stroke-width="${weight}pt"/>`,
      );
      cy += rowStep;
    }

    cx += colStep;
    col++;
  }

  return (
    `<svg style="position:absolute;inset:0;width:100%;height:100%;" ` +
    `xmlns="http://www.w3.org/2000/svg">${hexagons.join("")}</svg>`
  );
});
