import { describe, it, expect } from "vitest";
import { computeArrangement } from "../../src/output/sheet-layout.js";

const letterSheet = { name: "letter", width: 215.9, height: 279.4 };
const a4Sheet = { name: "a4", width: 210, height: 297 };

describe("computeArrangement", () => {
  it("arranges A5 on letter paper", () => {
    const result = computeArrangement(letterSheet, 148, 210, 5, false);
    expect(result.cols).toBe(1);
    expect(result.rows).toBe(1);
    expect(result.pagesPerSheet).toBe(1);
    expect(result.rotated).toBe(false);
  });

  it("auto-rotate fits more pages when rotated", () => {
    // A5 (148x210) on A4 (210x297): natural=1, rotated: 210/210=1 cols, 297/148=2 rows = 2
    const result = computeArrangement(a4Sheet, 148, 210, 0, true);
    expect(result.rotated).toBe(true);
    expect(result.pagesPerSheet).toBe(2);
  });

  it("prefers non-rotated on tie", () => {
    // Square template on square area - both fit the same
    const squareSheet = { name: "square", width: 200, height: 200 };
    const result = computeArrangement(squareSheet, 100, 100, 0, true);
    expect(result.rotated).toBe(false);
    expect(result.pagesPerSheet).toBe(4);
  });

  it("throws on zero-width template", () => {
    expect(() => computeArrangement(letterSheet, 0, 210, 5, false)).toThrow(
      "Template dimensions must be positive",
    );
  });

  it("throws on negative-height template", () => {
    expect(() => computeArrangement(letterSheet, 148, -1, 5, false)).toThrow(
      "Template dimensions must be positive",
    );
  });

  it("returns pagesPerSheet=0 when template is larger than sheet", () => {
    const result = computeArrangement(letterSheet, 300, 400, 5, false);
    expect(result.pagesPerSheet).toBe(0);
  });

  it("centers the grid on the printable area", () => {
    // 100x100 template on 210x297 sheet with 5mm margin
    // Printable: 200x287, cols=2, rows=2, used=200x200
    // offsetX = 5 + (200-200)/2 = 5, offsetY = 5 + (287-200)/2 = 48.5
    const result = computeArrangement(a4Sheet, 100, 100, 5, false);
    expect(result.cols).toBe(2);
    expect(result.rows).toBe(2);
    expect(result.offsetX).toBe(5);
    expect(result.offsetY).toBeCloseTo(48.5, 1);
  });
});
