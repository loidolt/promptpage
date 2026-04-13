import { describe, it, expect } from "vitest";
import { clampParams, sanitizeColor, sanitizeFont } from "../../src/specs/validation.js";

describe("sanitizeColor", () => {
  it("accepts valid 3-digit hex", () => {
    expect(sanitizeColor("#FFF")).toBe("#FFF");
    expect(sanitizeColor("#abc")).toBe("#abc");
  });

  it("accepts valid 6-digit hex", () => {
    expect(sanitizeColor("#FF0000")).toBe("#FF0000");
    expect(sanitizeColor("#cccccc")).toBe("#cccccc");
  });

  it("accepts valid 8-digit hex (with alpha)", () => {
    expect(sanitizeColor("#FF000080")).toBe("#FF000080");
  });

  it("rejects CSS injection attempts", () => {
    expect(sanitizeColor("red; position:fixed")).toBe("#CCCCCC");
    expect(sanitizeColor("#FFF; z-index:9999")).toBe("#CCCCCC");
    expect(sanitizeColor("rgb(0,0,0)")).toBe("#CCCCCC");
  });

  it("rejects named colors", () => {
    expect(sanitizeColor("red")).toBe("#CCCCCC");
    expect(sanitizeColor("transparent")).toBe("#CCCCCC");
  });

  it("rejects empty and invalid strings", () => {
    expect(sanitizeColor("")).toBe("#CCCCCC");
    expect(sanitizeColor("#GGGGGG")).toBe("#CCCCCC");
    expect(sanitizeColor("#12345")).toBe("#CCCCCC");
  });

  it("returns fallback for non-string values", () => {
    expect(sanitizeColor(42 as unknown as string)).toBe("#CCCCCC");
    expect(sanitizeColor(null as unknown as string)).toBe("#CCCCCC");
  });
});

describe("sanitizeFont", () => {
  it("accepts valid font names", () => {
    expect(sanitizeFont("Helvetica")).toBe("Helvetica");
    expect(sanitizeFont("Times New Roman")).toBe("Times New Roman");
    expect(sanitizeFont("Courier, monospace")).toBe("Courier, monospace");
    expect(sanitizeFont("Arial-Bold")).toBe("Arial-Bold");
  });

  it("rejects CSS injection attempts", () => {
    expect(sanitizeFont("Helvetica; color:red")).toBe("Helvetica");
    expect(sanitizeFont("font} .evil{display:block")).toBe("Helvetica");
  });

  it("rejects empty string", () => {
    expect(sanitizeFont("")).toBe("Helvetica");
  });

  it("returns fallback for non-string values", () => {
    expect(sanitizeFont(123 as unknown as string)).toBe("Helvetica");
    expect(sanitizeFont(undefined as unknown as string)).toBe("Helvetica");
  });
});

describe("clampParams string sanitization", () => {
  it("sanitizes color params in primitives", () => {
    const result = clampParams("ruled_lines", {
      spacing_mm: 7,
      color: "red; position:fixed",
      weight: 0.3,
    });
    expect(result.color).toBe("#CCCCCC");
  });

  it("sanitizes font params in primitives", () => {
    const result = clampParams("label", {
      text: "Hello",
      font: "Evil; font} .x{",
      font_size: 9,
    });
    expect(result.font).toBe("Helvetica");
  });

  it("passes through valid colors and fonts", () => {
    const result = clampParams("label", {
      text: "Hello",
      color: "#333333",
      font: "Helvetica",
      font_size: 9,
    });
    expect(result.color).toBe("#333333");
    expect(result.font).toBe("Helvetica");
  });

  it("sanitizes color params even without numeric limits", () => {
    const result = clampParams("fill", {
      color: "not-a-color",
      opacity: 0.5,
    });
    expect(result.color).toBe("#CCCCCC");
    expect(result.opacity).toBe(0.5);
  });

  it("clamps numeric values and sanitizes strings together", () => {
    const result = clampParams("fill", {
      color: "#FF0000",
      opacity: 5.0,
    });
    expect(result.color).toBe("#FF0000");
    expect(result.opacity).toBe(1.0);
  });
});
