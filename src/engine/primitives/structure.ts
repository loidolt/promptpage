/** Structural HTML primitives: separators, borders, stripes, fills, columns. */

import { Rect } from "../../specs/page-spec.js";
import { registerPrimitive } from "../registry.js";

registerPrimitive("separator", (rect: Rect, p: Record<string, unknown>): string => {
  const side = (p.side as string) ?? "bottom";
  const weight = (p.weight as number) ?? 0.5;
  const color = (p.color as string) ?? "#999999";
  const style = (p.style as string) ?? "solid";
  const insetMm = (p.inset_mm as number) ?? 0;

  const borderStyle = style === "dashed" ? "dashed" : "solid";
  const borderCss = `${weight}pt ${borderStyle} ${color}`;

  switch (side) {
    case "bottom":
      return `<div style="position:absolute; bottom:0; left:${insetMm}mm; right:${insetMm}mm; border-bottom:${borderCss};"></div>`;
    case "top":
      return `<div style="position:absolute; top:0; left:${insetMm}mm; right:${insetMm}mm; border-top:${borderCss};"></div>`;
    case "left":
      return `<div style="position:absolute; left:0; top:${insetMm}mm; bottom:${insetMm}mm; border-left:${borderCss};"></div>`;
    case "right":
      return `<div style="position:absolute; right:0; top:${insetMm}mm; bottom:${insetMm}mm; border-right:${borderCss};"></div>`;
    default:
      return "";
  }
});

registerPrimitive("border", (rect: Rect, p: Record<string, unknown>): string => {
  const color = (p.color as string) ?? "#999999";
  const weight = (p.weight as number) ?? 0.5;
  const radiusMm = (p.radius_mm as number) ?? 0;
  const style = (p.style as string) ?? "solid";

  const borderStyle = style === "dashed" ? "dashed" : "solid";
  const radius = radiusMm > 0 ? `border-radius:${radiusMm}mm;` : "";

  return (
    `<div style="position:absolute; inset:0; ` +
    `border:${weight}pt ${borderStyle} ${color}; ${radius}"></div>`
  );
});

registerPrimitive("accent_stripe", (rect: Rect, p: Record<string, unknown>): string => {
  const side = (p.side as string) ?? "left";
  const widthMm = (p.width_mm as number) ?? 2.0;
  const color = (p.color as string) ?? "#3B6B8A";

  switch (side) {
    case "left":
      return `<div style="position:absolute; left:0; top:0; width:${widthMm}mm; height:100%; background:${color};"></div>`;
    case "right":
      return `<div style="position:absolute; right:0; top:0; width:${widthMm}mm; height:100%; background:${color};"></div>`;
    case "top":
      return `<div style="position:absolute; left:0; top:0; width:100%; height:${widthMm}mm; background:${color};"></div>`;
    case "bottom":
      return `<div style="position:absolute; left:0; bottom:0; width:100%; height:${widthMm}mm; background:${color};"></div>`;
    default:
      return "";
  }
});

registerPrimitive("columns", (rect: Rect, p: Record<string, unknown>): string => {
  const count = (p.count as number) ?? 2;
  const gutterMm = (p.gutter_mm as number) ?? 5.0;
  const separatorColor = p.separator_color as string | null | undefined;
  const separatorWeight = (p.separator_weight as number) ?? 0.3;

  if (count < 2 || !separatorColor) return "";

  const totalGutter = gutterMm * (count - 1);
  const colWidth = (rect.width - totalGutter) / count;
  const lines: string[] = [];

  for (let i = 1; i < count; i++) {
    const xMm = i * colWidth + (i - 0.5) * gutterMm;
    lines.push(
      `<div style="position:absolute; left:${xMm.toFixed(2)}mm; top:0; ` +
      `height:100%; border-left:${separatorWeight}pt solid ${separatorColor};"></div>`,
    );
  }

  return lines.join("\n");
});

registerPrimitive("margin_line", (rect: Rect, p: Record<string, unknown>): string => {
  const offsetMm = (p.offset_mm as number) ?? 20.0;
  const axis = (p.axis as string) ?? "x";
  const color = (p.color as string) ?? "#FFCCCC";
  const style = (p.style as string) ?? "solid";
  const weight = (p.weight as number) ?? 0.4;

  const borderStyle = style === "dashed" ? "dashed" : "solid";

  if (axis === "x") {
    return (
      `<div style="position:absolute; left:${offsetMm}mm; top:0; ` +
      `height:100%; border-left:${weight}pt ${borderStyle} ${color};"></div>`
    );
  }
  return (
    `<div style="position:absolute; top:${offsetMm}mm; left:0; ` +
    `width:100%; border-top:${weight}pt ${borderStyle} ${color};"></div>`
  );
});

registerPrimitive("fill", (rect: Rect, p: Record<string, unknown>): string => {
  const color = (p.color as string) ?? "#F5F5F5";
  const opacity = (p.opacity as number) ?? 1.0;

  const opacityCss = opacity < 1.0 ? `opacity:${opacity};` : "";
  return (
    `<div style="position:absolute; inset:0; ` +
    `background:${color}; ${opacityCss}"></div>`
  );
});
