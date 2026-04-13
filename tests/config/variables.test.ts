import { describe, it, expect } from "vitest";
import { substituteVariables } from "../../src/config/variables.js";

describe("substituteVariables", () => {
  const vars = { accent_color: "#FF0000", label: "Hello" };

  it("replaces known variables in strings", () => {
    expect(substituteVariables("{accent_color}", vars)).toBe("#FF0000");
  });

  it("leaves unknown variables unchanged", () => {
    expect(substituteVariables("{unknown}", vars)).toBe("{unknown}");
  });

  it("replaces multiple variables in one string", () => {
    expect(substituteVariables("{label} - {accent_color}", vars)).toBe("Hello - #FF0000");
  });

  it("traverses nested objects", () => {
    const obj = { a: { b: "{accent_color}" } };
    const result = substituteVariables(obj, vars) as Record<string, unknown>;
    expect((result.a as Record<string, unknown>).b).toBe("#FF0000");
  });

  it("traverses arrays", () => {
    const arr = ["{label}", "{accent_color}"];
    const result = substituteVariables(arr, vars) as string[];
    expect(result).toEqual(["Hello", "#FF0000"]);
  });

  it("passes numbers through unchanged", () => {
    expect(substituteVariables(42, vars)).toBe(42);
  });

  it("passes booleans through unchanged", () => {
    expect(substituteVariables(true, vars)).toBe(true);
  });

  it("passes null through unchanged", () => {
    expect(substituteVariables(null, vars)).toBe(null);
  });
});
