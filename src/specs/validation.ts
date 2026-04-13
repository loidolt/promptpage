/** Value clamping and sanitization for primitive parameters. */

function clamp(value: number, minVal: number, maxVal: number): number {
  if (value < minVal) return minVal;
  if (value > maxVal) return maxVal;
  return value;
}

const HEX_COLOR_RE = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/;
const SAFE_FONT_RE = /^[a-zA-Z0-9 ,\-']+$/;
const DEFAULT_COLOR = "#CCCCCC";

const COLOR_PARAMS = new Set([
  "color", "separator_color", "underline_color", "label_color",
  "baseline_color", "major_color", "empty_color",
]);
const FONT_PARAMS = new Set(["font"]);

/** Validate a hex color string; returns fallback if invalid. */
export function sanitizeColor(value: string): string {
  if (typeof value !== "string") return DEFAULT_COLOR;
  return HEX_COLOR_RE.test(value) ? value : DEFAULT_COLOR;
}

/** Strip unsafe characters from a font-family value. */
export function sanitizeFont(value: string): string {
  if (typeof value !== "string") return "Helvetica";
  return SAFE_FONT_RE.test(value) ? value : "Helvetica";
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
  fill: {
    opacity: [0.0, 1.0],
  },
  columns: {
    count: [1, 20],
    gutter_mm: [0.0, 30.0],
    separator_weight: [0.1, 2.0],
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
    gap_mm: [1.0, 30.0],
  },
  time_slots: {
    font_size: [4.0, 14.0],
    weight: [0.1, 1.0],
    start_hour: [0, 23],
    end_hour: [1, 24],
    interval_min: [5, 180],
  },
  day_number_headers: {
    font_size: [4.0, 14.0],
    cell_size_mm: [2.0, 12.0],
  },
  habit_row: {
    cell_size_mm: [2.0, 12.0],
    font_size: [4.0, 14.0],
    cells: [1, 60],
    spacing_mm: [0.2, 10.0],
  },
  rating_scale: {
    size_mm: [2.0, 15.0],
    font_size: [4.0, 14.0],
    min_val: [0, 20],
    max_val: [1, 20],
    spacing_mm: [0.5, 10.0],
  },
  progress_bar: {
    height_mm: [2.0, 15.0],
    segments: [1, 50],
    spacing_mm: [0.0, 5.0],
  },
  watermark_text: {
    font_size: [8.0, 200.0],
    opacity: [0.0, 1.0],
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
  const result = { ...params };

  // Clamp numeric parameters
  const limits = PRIMITIVE_LIMITS[primitiveName];
  if (limits) {
    for (const [key, [lo, hi]] of Object.entries(limits)) {
      if (key in result && typeof result[key] === "number") {
        result[key] = clamp(result[key] as number, lo, hi);
      }
    }
  }

  // Sanitize string parameters (colors and fonts)
  for (const key of Object.keys(result)) {
    if (typeof result[key] !== "string") continue;
    if (COLOR_PARAMS.has(key)) {
      result[key] = sanitizeColor(result[key] as string);
    } else if (FONT_PARAMS.has(key)) {
      result[key] = sanitizeFont(result[key] as string);
    }
  }

  return result;
}
