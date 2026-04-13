/** Value clamping for primitive parameters. */

function clamp(value: number, minVal: number, maxVal: number): number {
  if (value < minVal) return minVal;
  if (value > maxVal) return maxVal;
  return value;
}

export const PRIMITIVE_LIMITS: Record<string, Record<string, [number, number]>> = {
  ruled_lines: {
    spacing_mm: [3.0, 25.0],
    weight: [0.05, 1.0],
  },
  dot_grid: {
    spacing_mm: [3.0, 20.0],
    dot_radius: [0.1, 1.5],
  },
  graph_grid: {
    spacing_mm: [2.0, 30.0],
    weight: [0.05, 1.0],
  },
  label: {
    font_size: [4.0, 72.0],
  },
  separator: {
    weight: [0.1, 3.0],
  },
  border: {
    weight: [0.1, 3.0],
    radius_mm: [0.0, 20.0],
  },
  accent_stripe: {
    width_mm: [0.5, 15.0],
  },
  checkbox_column: {
    spacing_mm: [4.0, 25.0],
    size_mm: [1.5, 8.0],
  },
  page_number: {
    font_size: [4.0, 24.0],
  },
  date_field: {
    font_size: [5.0, 24.0],
  },
  text_field: {
    font_size: [5.0, 24.0],
  },
  isometric_grid: {
    spacing_mm: [3.0, 20.0],
    weight: [0.05, 1.0],
  },
  hex_grid: {
    spacing_mm: [4.0, 25.0],
    weight: [0.05, 1.0],
  },
  music_staff: {
    staff_spacing_mm: [1.0, 5.0],
    weight: [0.1, 1.0],
    gap_mm: [3.0, 30.0],
  },
  calligraphy_lines: {
    x_height_mm: [2.0, 15.0],
    ascender_mm: [1.0, 10.0],
    descender_mm: [1.0, 10.0],
    weight: [0.1, 1.0],
  },
  time_slots: {
    font_size: [4.0, 14.0],
    weight: [0.1, 1.0],
  },
  day_number_headers: {
    font_size: [4.0, 14.0],
    cell_size_mm: [2.0, 12.0],
  },
  habit_row: {
    cell_size_mm: [2.0, 12.0],
    font_size: [4.0, 14.0],
  },
  rating_scale: {
    size_mm: [2.0, 15.0],
    font_size: [4.0, 14.0],
  },
  progress_bar: {
    height_mm: [2.0, 15.0],
  },
  numbering_column: {
    spacing_mm: [3.0, 25.0],
    font_size: [4.0, 14.0],
  },
  margin_line: {
    weight: [0.1, 2.0],
  },
};

export function clampParams(
  primitiveName: string,
  params: Record<string, unknown>,
): Record<string, unknown> {
  const limits = PRIMITIVE_LIMITS[primitiveName];
  if (!limits) return params;

  const result = { ...params };
  for (const [key, [lo, hi]] of Object.entries(limits)) {
    if (key in result && typeof result[key] === "number") {
      result[key] = clamp(result[key] as number, lo, hi);
    }
  }
  return result;
}
