import { describe, it, expect } from "vitest";
import { GlobalConfigSchema, PageNumberConfigSchema } from "../../src/config/schema.js";

describe("Color validation", () => {
  it("accepts 6-digit hex color", () => {
    const result = GlobalConfigSchema.parse({ accent_color: "#FF0000" });
    expect(result.accent_color).toBe("#FF0000");
  });

  it("accepts 3-digit hex color", () => {
    const result = GlobalConfigSchema.parse({ accent_color: "#FFF" });
    expect(result.accent_color).toBe("#FFF");
  });

  it("accepts 8-digit hex color with alpha", () => {
    const result = GlobalConfigSchema.parse({ accent_color: "#FF000080" });
    expect(result.accent_color).toBe("#FF000080");
  });

  it("accepts lowercase hex color", () => {
    const result = GlobalConfigSchema.parse({ accent_color: "#abcdef" });
    expect(result.accent_color).toBe("#abcdef");
  });

  it("rejects invalid hex digits", () => {
    expect(() => GlobalConfigSchema.parse({ accent_color: "#GGGGGG" })).toThrow();
  });

  it("rejects named colors", () => {
    expect(() => GlobalConfigSchema.parse({ accent_color: "red" })).toThrow();
  });

  it("rejects rgb() format", () => {
    expect(() => GlobalConfigSchema.parse({ accent_color: "rgb(0,0,0)" })).toThrow();
  });

  it("rejects empty string", () => {
    expect(() => GlobalConfigSchema.parse({ accent_color: "" })).toThrow();
  });

  it("validates all three color fields", () => {
    expect(() =>
      GlobalConfigSchema.parse({ line_color: "invalid" }),
    ).toThrow();
    expect(() =>
      GlobalConfigSchema.parse({ label_color: "invalid" }),
    ).toThrow();
  });

  it("validates page number color", () => {
    expect(() =>
      PageNumberConfigSchema.parse({ color: "not-a-color" }),
    ).toThrow();
  });

  it("uses valid defaults when no color provided", () => {
    const result = GlobalConfigSchema.parse({});
    expect(result.accent_color).toBe("#333333");
    expect(result.line_color).toBe("#CCCCCC");
    expect(result.label_color).toBe("#666666");
  });
});
