/** Content HTML primitives: labels, page numbers, fields. */

import { Rect } from "../../specs/page-spec.js";
import { escapeHtml } from "../html-engine.js";
import { registerPrimitive } from "../registry.js";

function positionCss(position: string, paddingMm?: number[] | null): string {
  let pad = paddingMm ?? [0, 0, 0, 0];
  if (pad.length === 1) pad = [pad[0], pad[0], pad[0], pad[0]];
  else if (pad.length === 2) pad = [pad[0], pad[1], pad[0], pad[1]];
  else if (pad.length === 3) pad = [pad[0], pad[1], pad[2], pad[1]];

  const parts: string[] = ["position:absolute;"];
  const transforms: string[] = [];

  if (position.includes("top")) {
    parts.push(`top:${pad[0]}mm;`);
  } else if (position.includes("bottom")) {
    parts.push(`bottom:${pad[2]}mm;`);
  } else {
    parts.push("top:50%;");
    transforms.push("translateY(-50%)");
  }

  if (position.includes("left")) {
    parts.push(`left:${pad[3]}mm;`);
  } else if (position.includes("right")) {
    parts.push(`right:${pad[1]}mm;`);
  } else {
    parts.push("left:50%;");
    transforms.push("translateX(-50%)");
  }

  if (transforms.length > 0) {
    parts.push(`transform:${transforms.join(" ")};`);
  }

  return parts.join(" ");
}

registerPrimitive("label", (rect: Rect, p: Record<string, unknown>): string => {
  const text = (p.text as string) ?? "";
  if (!text) return "";

  const fontSize = (p.font_size as number) ?? 9;
  const font = (p.font as string) ?? "Helvetica";
  const color = (p.color as string) ?? "#333333";
  const align = (p.align as string) ?? "left";
  const position = (p.position as string) ?? "top_left";
  const paddingMm = p.padding_mm as number[] | null | undefined;

  const posCss = positionCss(position, paddingMm);
  const textAlign = ["left", "center", "right"].includes(align) ? align : "left";

  return (
    `<div style="${posCss} font-size:${fontSize}pt; color:${color}; ` +
    `font-family:${font}, Arial, sans-serif; text-align:${textAlign}; ` +
    `white-space:nowrap;">${escapeHtml(text)}</div>`
  );
});

registerPrimitive("page_number", (rect: Rect, p: Record<string, unknown>): string => {
  const fontSize = (p.font_size as number) ?? 7;
  const color = (p.color as string) ?? "#999999";
  const align = (p.align as string) ?? "center";
  const fmt = (p.format as string) ?? "{n}";
  const font = (p.font as string) ?? "Helvetica";
  const pageNum = (p._page_num as number) ?? 1;
  const totalPages = (p._total_pages as number) ?? 1;

  const text = fmt.replace("{n}", String(pageNum)).replace("{total}", String(totalPages));
  const textAlign = ({ left: "left", center: "center", right: "right" } as Record<string, string>)[align] ?? "center";

  return (
    `<div style="position:absolute; bottom:1mm; left:0; width:100%; ` +
    `text-align:${textAlign}; font-size:${fontSize}pt; color:${color}; ` +
    `font-family:${font}, Arial, sans-serif;">${escapeHtml(text)}</div>`
  );
});

registerPrimitive("date_field", (rect: Rect, p: Record<string, unknown>): string => {
  const format = (p.format as string) ?? "Date: ____________";
  const fontSize = (p.font_size as number) ?? 8;
  const color = (p.color as string) ?? "#666666";
  const position = (p.position as string) ?? "top_right";
  const font = (p.font as string) ?? "Helvetica";

  const posCss = positionCss(position);

  return (
    `<div style="${posCss} font-size:${fontSize}pt; color:${color}; ` +
    `font-family:${font}, Arial, sans-serif; white-space:nowrap;">` +
    `${escapeHtml(format)}</div>`
  );
});

registerPrimitive("text_field", (rect: Rect, p: Record<string, unknown>): string => {
  const label = (p.label as string) ?? "";
  const widthMm = (p.width_mm as number) ?? 50;
  const underlineColor = (p.underline_color as string) ?? "#CCCCCC";
  const position = (p.position as string) ?? "top_left";
  const fontSize = (p.font_size as number) ?? 8;
  const font = (p.font as string) ?? "Helvetica";
  const color = (p.color as string) ?? "#666666";

  const posCss = positionCss(position);
  const labelHtml = label ? escapeHtml(label) : "";

  return (
    `<div style="${posCss} font-size:${fontSize}pt; color:${color}; ` +
    `font-family:${font}, Arial, sans-serif; white-space:nowrap; ` +
    `display:flex; align-items:baseline; gap:1mm;">` +
    `<span>${labelHtml}</span>` +
    `<span style="display:inline-block; width:${widthMm}mm; ` +
    `border-bottom:0.5pt solid ${underlineColor};"></span>` +
    `</div>`
  );
});
