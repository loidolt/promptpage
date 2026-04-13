import { describe, it, expect } from "vitest";
import { registerPrimitive, getHtmlPrimitive, listHtmlPrimitives } from "../../src/engine/registry.js";

// Import all primitives so the registry is populated
import "../../src/engine/primitives/index.js";

describe("Primitive registry", () => {
  it("throws on duplicate registration", () => {
    expect(() => registerPrimitive("ruled_lines", () => "")).toThrow(
      "already registered",
    );
  });

  it("throws on unknown primitive with available list", () => {
    expect(() => getHtmlPrimitive("nonexistent_primitive")).toThrow("Unknown HTML primitive");
    try {
      getHtmlPrimitive("nonexistent_primitive");
    } catch (e) {
      expect((e as Error).message).toContain("ruled_lines");
    }
  });

  it("listHtmlPrimitives returns sorted array", () => {
    const list = listHtmlPrimitives();
    const sorted = [...list].sort();
    expect(list).toEqual(sorted);
  });

  it("listHtmlPrimitives includes watermark_text", () => {
    const list = listHtmlPrimitives();
    expect(list).toContain("watermark_text");
  });
});
