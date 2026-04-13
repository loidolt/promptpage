/** Core page geometry types. All dimensions in millimeters. */

export const MM_TO_PT = 72.0 / 25.4; // 2.834645669...
export const PT_TO_MM = 25.4 / 72.0; // 0.352777...

export class Rect {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;

  constructor(x: number, y: number, width: number, height: number) {
    this.x = x;
    this.y = y;
    this.width = width;
    this.height = height;
  }

  get right(): number {
    return this.x + this.width;
  }

  get bottom(): number {
    return this.y + this.height;
  }

  /** Convert to (x, y, width, height) in points. */
  get pt(): [number, number, number, number] {
    return [
      this.x * MM_TO_PT,
      this.y * MM_TO_PT,
      this.width * MM_TO_PT,
      this.height * MM_TO_PT,
    ];
  }

  /** Split into top and bottom at offset from top edge. */
  splitHorizontal(atMm: number): [Rect, Rect] {
    atMm = Math.min(Math.max(atMm, 0), this.height);
    const top = new Rect(this.x, this.y, this.width, atMm);
    const bottom = new Rect(this.x, this.y + atMm, this.width, this.height - atMm);
    return [top, bottom];
  }

  /** Split into left and right at offset from left edge. */
  splitVertical(atMm: number): [Rect, Rect] {
    atMm = Math.min(Math.max(atMm, 0), this.width);
    const left = new Rect(this.x, this.y, atMm, this.height);
    const right = new Rect(this.x + atMm, this.y, this.width - atMm, this.height);
    return [left, right];
  }

  /** Return a new Rect inset by the given amounts (mm). */
  inset(top: number = 0, right: number = 0, bottom: number = 0, left: number = 0): Rect {
    return new Rect(
      this.x + left,
      this.y + top,
      Math.max(0, this.width - left - right),
      Math.max(0, this.height - top - bottom),
    );
  }
}

export interface PageSpec {
  name: string;
  width: number;
  height: number;
  margin_top: number;
  margin_bottom: number;
  margin_left: number;
  margin_right: number;
}

export function safeArea(spec: PageSpec): Rect {
  return new Rect(
    spec.margin_left,
    spec.margin_top,
    spec.width - spec.margin_left - spec.margin_right,
    spec.height - spec.margin_top - spec.margin_bottom,
  );
}

export function withBinding(spec: PageSpec, side: string = "left", gutterMm: number = 0): PageSpec {
  if (gutterMm <= 0) return spec;
  const result = { ...spec };
  if (side === "left") {
    result.margin_left = spec.margin_left + gutterMm;
  } else if (side === "right") {
    result.margin_right = spec.margin_right + gutterMm;
  } else if (side === "top") {
    result.margin_top = spec.margin_top + gutterMm;
  }
  return result;
}
