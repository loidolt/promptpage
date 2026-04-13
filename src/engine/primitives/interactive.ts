/** Interactive HTML primitives: checkboxes, numbering. */

import { Rect, PT_TO_MM } from "../../specs/page-spec.js";
import { registerPrimitive } from "../registry.js";

registerPrimitive("checkbox_column", (rect: Rect, p: Record<string, unknown>): string => {
  const spacingMm = (p.spacing_mm as number) ?? 7.0;
  const sizeMm = (p.size_mm as number) ?? 3.0;
  const color = (p.color as string) ?? "#AAAAAA";
  const shape = (p.shape as string) ?? "square";
  const count = p.count as number | null | undefined;

  const radius = shape === "circle" ? "border-radius:50%;" : "";
  const items: string[] = [];

  let y = spacingMm;
  let drawn = 0;

  while (y + sizeMm <= rect.height) {
    if (count != null && drawn >= count) break;

    const top = y - sizeMm - 0.5;
    items.push(
      `<div style="position:absolute; left:1mm; top:${top.toFixed(2)}mm; ` +
      `width:${sizeMm}mm; height:${sizeMm}mm; ` +
      `border:0.5pt solid ${color}; ${radius}"></div>`,
    );
    y += spacingMm;
    drawn++;
  }

  return items.join("\n");
});

registerPrimitive("numbering_column", (rect: Rect, p: Record<string, unknown>): string => {
  const spacingMm = (p.spacing_mm as number) ?? 7.0;
  const start = (p.start as number) ?? 1;
  const fontSize = (p.font_size as number) ?? 6;
  const color = (p.color as string) ?? "#BBBBBB";
  const font = (p.font as string) ?? "Helvetica";

  const fontHeightMm = fontSize * PT_TO_MM;
  const items: string[] = [];

  let y = spacingMm;
  let num = start;

  while (y <= rect.height) {
    const top = y - fontHeightMm;
    items.push(
      `<div style="position:absolute; top:${top.toFixed(2)}mm; left:0; width:6mm; ` +
      `text-align:right; font-size:${fontSize}pt; color:${color}; ` +
      `font-family:${font}, Arial, sans-serif; line-height:1;">` +
      `${num}</div>`,
    );
    y += spacingMm;
    num++;
  }

  return items.join("\n");
});
