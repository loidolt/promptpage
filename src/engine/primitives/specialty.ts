/** Specialty HTML primitives: music staff, calligraphy, time slots, habit rows, etc. */

import { Rect, PT_TO_MM } from "../../specs/page-spec.js";
import { escapeHtml } from "../html-engine.js";
import { registerPrimitive } from "../registry.js";

registerPrimitive("music_staff", (rect: Rect, p: Record<string, unknown>): string => {
  const staffSpacingMm = (p.staff_spacing_mm as number) ?? 2.0;
  const color = (p.color as string) ?? "#CCCCCC";
  const weight = (p.weight as number) ?? 0.3;
  const stavesPerZone = p.staves_per_zone as number | null | undefined;
  const gapMm = (p.gap_mm as number) ?? 10.0;

  const staffHeight = staffSpacingMm * 4;
  const totalPerStaff = staffHeight + gapMm;

  const lines: string[] = [];
  let y = gapMm / 2;
  let drawn = 0;

  while (y + staffHeight <= rect.height) {
    if (stavesPerZone != null && drawn >= stavesPerZone) break;
    for (let lineIdx = 0; lineIdx < 5; lineIdx++) {
      const ly = y + lineIdx * staffSpacingMm;
      lines.push(
        `<line x1="0" y1="${ly.toFixed(2)}mm" x2="${rect.width}mm" y2="${ly.toFixed(2)}mm" ` +
        `stroke="${color}" stroke-width="${weight}pt"/>`,
      );
    }
    y += totalPerStaff;
    drawn++;
  }

  return (
    `<svg style="position:absolute;inset:0;width:100%;height:100%;" ` +
    `xmlns="http://www.w3.org/2000/svg">${lines.join("")}</svg>`
  );
});

registerPrimitive("calligraphy_lines", (rect: Rect, p: Record<string, unknown>): string => {
  const xHeightMm = (p.x_height_mm as number) ?? 5.0;
  const ascenderMm = (p.ascender_mm as number) ?? 3.0;
  const descenderMm = (p.descender_mm as number) ?? 3.0;
  const color = (p.color as string) ?? "#CCCCCC";
  const baselineColor = (p.baseline_color as string | null) ?? color;
  const weight = (p.weight as number) ?? 0.3;
  const gapMm = (p.gap_mm as number) ?? 5.0;

  const totalHeight = ascenderMm + xHeightMm + descenderMm;
  const blockHeight = totalHeight + gapMm;

  const lines: string[] = [];
  let y = gapMm / 2;

  while (y + totalHeight <= rect.height) {
    // Ascender (dashed)
    lines.push(
      `<line x1="0" y1="${y.toFixed(2)}mm" x2="${rect.width}mm" y2="${y.toFixed(2)}mm" ` +
      `stroke="${color}" stroke-width="${weight}pt" stroke-dasharray="2,2"/>`,
    );
    // Waistline
    const waistY = y + ascenderMm;
    lines.push(
      `<line x1="0" y1="${waistY.toFixed(2)}mm" x2="${rect.width}mm" y2="${waistY.toFixed(2)}mm" ` +
      `stroke="${color}" stroke-width="${weight}pt"/>`,
    );
    // Baseline (thicker)
    const baselineY = waistY + xHeightMm;
    lines.push(
      `<line x1="0" y1="${baselineY.toFixed(2)}mm" x2="${rect.width}mm" y2="${baselineY.toFixed(2)}mm" ` +
      `stroke="${baselineColor}" stroke-width="${(weight * 1.5)}pt"/>`,
    );
    // Descender (dashed)
    const descY = baselineY + descenderMm;
    lines.push(
      `<line x1="0" y1="${descY.toFixed(2)}mm" x2="${rect.width}mm" y2="${descY.toFixed(2)}mm" ` +
      `stroke="${color}" stroke-width="${weight}pt" stroke-dasharray="2,2"/>`,
    );
    y += blockHeight;
  }

  return (
    `<svg style="position:absolute;inset:0;width:100%;height:100%;" ` +
    `xmlns="http://www.w3.org/2000/svg">${lines.join("")}</svg>`
  );
});

registerPrimitive("time_slots", (rect: Rect, p: Record<string, unknown>): string => {
  const startHour = (p.start_hour as number) ?? 6;
  const endHour = (p.end_hour as number) ?? 22;
  const intervalMin = (p.interval_min as number) ?? 60;
  const color = (p.color as string) ?? "#CCCCCC";
  const labelColor = (p.label_color as string) ?? "#999999";
  const labelFormat = (p.label_format as string) ?? "{h}";
  const fontSize = (p.font_size as number) ?? 6;
  const font = (p.font as string) ?? "Helvetica";
  const weight = (p.weight as number) ?? 0.3;
  const halfHourStyle = (p.half_hour_style as string) ?? "dashed";

  const totalMinutes = (endHour - startHour) * 60;
  if (totalMinutes <= 0) return "";

  const slots = Math.floor(totalMinutes / intervalMin);
  const slotHeight = (rect.height - 4) / Math.max(slots, 1);
  const labelWidth = 10;

  const items: string[] = [];
  let y = 2;
  let currentMin = startHour * 60;

  for (let i = 0; i <= slots; i++) {
    const hour = Math.floor(currentMin / 60);
    const minute = currentMin % 60;

    if (minute === 0) {
      const lbl = labelFormat
        .replace("{h}", String(hour))
        .replace("{hh}", String(hour).padStart(2, "0"))
        .replace("{H}", String(hour % 12 || 12))
        .replace("{ampm}", hour < 12 ? "am" : "pm");
      items.push(
        `<div style="position:absolute; top:${y.toFixed(2)}mm; left:0; ` +
        `width:${labelWidth}mm; font-size:${fontSize}pt; ` +
        `color:${labelColor}; font-family:${font}, Arial, sans-serif; ` +
        `line-height:1;">${escapeHtml(lbl)}</div>`,
      );
    }

    if (i < slots) {
      const dash = minute !== 0 && halfHourStyle === "dashed" ? ' stroke-dasharray="2,2"' : "";
      const w = minute === 0 ? weight : weight * 0.7;
      items.push(
        `<svg style="position:absolute; top:${y.toFixed(2)}mm; left:${labelWidth}mm; ` +
        `width:calc(100% - ${labelWidth}mm); height:1mm;" ` +
        `xmlns="http://www.w3.org/2000/svg">` +
        `<line x1="0" y1="0" x2="100%" y2="0" ` +
        `stroke="${color}" stroke-width="${w}pt"${dash}/></svg>`,
      );
    }

    y += slotHeight;
    currentMin += intervalMin;
  }

  return items.join("\n");
});

registerPrimitive("day_number_headers", (rect: Rect, p: Record<string, unknown>): string => {
  const days = (p.days as number) ?? 31;
  const cellSizeMm = (p.cell_size_mm as number) ?? 4.0;
  const spacingMm = (p.spacing_mm as number) ?? 0.8;
  const labelWidthMm = (p.label_width_mm as number) ?? 25.0;
  const color = (p.color as string) ?? "#999999";
  const fontSize = (p.font_size as number) ?? 5;
  const font = (p.font as string) ?? "Helvetica";

  const items: string[] = [];
  const cellStartX = labelWidthMm + 2;

  for (let i = 0; i < days; i++) {
    const cx = cellStartX + i * (cellSizeMm + spacingMm);
    if (cx + cellSizeMm > rect.width) break;
    items.push(
      `<div style="position:absolute; left:${cx.toFixed(2)}mm; top:0; ` +
      `width:${cellSizeMm}mm; height:100%; display:flex; ` +
      `align-items:center; justify-content:center; ` +
      `font-size:${fontSize}pt; color:${color}; ` +
      `font-family:${font}, Arial, sans-serif;">${i + 1}</div>`,
    );
  }

  return items.join("\n");
});

registerPrimitive("habit_row", (rect: Rect, p: Record<string, unknown>): string => {
  const label = (p.label as string) ?? "";
  const cells = (p.cells as number) ?? 7;
  const cellShape = (p.cell_shape as string) ?? "square";
  const cellSizeMm = (p.cell_size_mm as number) ?? 5.0;
  const color = (p.color as string) ?? "#CCCCCC";
  const labelColor = (p.label_color as string) ?? "#666666";
  const fontSize = (p.font_size as number) ?? 7;
  const font = (p.font as string) ?? "Helvetica";
  const spacingMm = (p.spacing_mm as number) ?? 1.0;
  const labelWidthMm = p.label_width_mm as number | null | undefined;
  const labelUnderline = (p.label_underline as boolean) ?? false;

  let lw: number;
  if (labelWidthMm != null) {
    lw = labelWidthMm;
  } else if (label) {
    lw = Math.max(label.length * fontSize * 0.5 * PT_TO_MM, 20);
  } else {
    lw = 0;
  }

  const items: string[] = [];

  if (label) {
    items.push(
      `<div style="position:absolute; left:1mm; top:0; width:${lw}mm; ` +
      `height:100%; display:flex; align-items:center; ` +
      `font-size:${fontSize}pt; color:${labelColor}; ` +
      `font-family:${font}, Arial, sans-serif;">${escapeHtml(label)}</div>`,
    );
  } else if (labelUnderline && lw > 0) {
    items.push(
      `<div style="position:absolute; left:1mm; top:50%; width:${lw - 1}mm; ` +
      `border-bottom:0.3pt solid ${color};"></div>`,
    );
  }

  const radius = cellShape === "circle" ? "border-radius:50%;" : "";
  const cellStartX = lw + 2;
  const cellTop = (rect.height - cellSizeMm) / 2;

  for (let i = 0; i < cells; i++) {
    const cx = cellStartX + i * (cellSizeMm + spacingMm);
    if (cx + cellSizeMm > rect.width) break;
    items.push(
      `<div style="position:absolute; left:${cx.toFixed(2)}mm; top:${cellTop.toFixed(2)}mm; ` +
      `width:${cellSizeMm}mm; height:${cellSizeMm}mm; ` +
      `border:0.5pt solid ${color}; ${radius}"></div>`,
    );
  }

  return items.join("\n");
});

registerPrimitive("rating_scale", (rect: Rect, p: Record<string, unknown>): string => {
  const minVal = (p.min_val as number) ?? 1;
  const maxVal = (p.max_val as number) ?? 5;
  const shape = (p.shape as string) ?? "circle";
  const sizeMm = (p.size_mm as number) ?? 5.0;
  const color = (p.color as string) ?? "#CCCCCC";
  const labelLeft = (p.label_left as string) ?? "";
  const labelRight = (p.label_right as string) ?? "";
  const labelColor = (p.label_color as string) ?? "#999999";
  const fontSize = (p.font_size as number) ?? 6;
  const font = (p.font as string) ?? "Helvetica";
  const spacingMm = (p.spacing_mm as number) ?? 2.0;

  const count = maxVal - minVal + 1;
  const totalWidth = count * sizeMm + (count - 1) * spacingMm;
  const startX = (rect.width - totalWidth) / 2;
  const cy = rect.height / 2;

  const items: string[] = [];
  const radius = shape === "circle" ? "border-radius:50%;" : "";

  if (labelLeft) {
    items.push(
      `<div style="position:absolute; right:calc(50% + ${totalWidth / 2 + 3}mm); ` +
      `top:0; height:100%; display:flex; align-items:center; ` +
      `font-size:${fontSize}pt; color:${labelColor}; ` +
      `font-family:${font}, Arial, sans-serif;">${escapeHtml(labelLeft)}</div>`,
    );
  }

  for (let i = 0; i < count; i++) {
    const cx = startX + i * (sizeMm + spacingMm);
    const top = cy - sizeMm / 2;
    items.push(
      `<div style="position:absolute; left:${cx.toFixed(2)}mm; top:${top.toFixed(2)}mm; ` +
      `width:${sizeMm}mm; height:${sizeMm}mm; ` +
      `border:0.5pt solid ${color}; ${radius}"></div>`,
    );
  }

  if (labelRight) {
    items.push(
      `<div style="position:absolute; left:calc(50% + ${totalWidth / 2 + 3}mm); ` +
      `top:0; height:100%; display:flex; align-items:center; ` +
      `font-size:${fontSize}pt; color:${labelColor}; ` +
      `font-family:${font}, Arial, sans-serif;">${escapeHtml(labelRight)}</div>`,
    );
  }

  return items.join("\n");
});

registerPrimitive("progress_bar", (rect: Rect, p: Record<string, unknown>): string => {
  const segments = (p.segments as number) ?? 10;
  const color = (p.color as string) ?? "#CCCCCC";
  const emptyColor = (p.empty_color as string) ?? "#F0F0F0";
  const heightMm = (p.height_mm as number) ?? 5.0;
  const spacingMm = (p.spacing_mm as number) ?? 1.0;

  const barTop = (rect.height - heightMm) / 2;
  const totalSpacing = spacingMm * (segments - 1);
  const segWidth = (rect.width - totalSpacing) / segments;

  const items: string[] = [];
  for (let i = 0; i < segments; i++) {
    const sx = i * (segWidth + spacingMm);
    items.push(
      `<div style="position:absolute; left:${sx.toFixed(2)}mm; top:${barTop.toFixed(2)}mm; ` +
      `width:${segWidth.toFixed(2)}mm; height:${heightMm}mm; ` +
      `background:${emptyColor}; border:0.3pt solid ${color};"></div>`,
    );
  }

  return items.join("\n");
});

registerPrimitive("watermark_text", (rect: Rect, p: Record<string, unknown>): string => {
  const text = (p.text as string) ?? "";
  if (!text) return "";

  const fontSize = (p.font_size as number) ?? 72;
  const color = (p.color as string) ?? "#F0F0F0";
  const opacity = (p.opacity as number) ?? 0.3;

  return (
    `<div style="position:absolute; inset:0; display:flex; ` +
    `align-items:center; justify-content:center; ` +
    `font-size:${fontSize}pt; color:${color}; opacity:${opacity}; ` +
    `font-family:Helvetica, Arial, sans-serif; pointer-events:none;">` +
    `${escapeHtml(text)}</div>`
  );
});
