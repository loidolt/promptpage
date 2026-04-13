import { describe, it, expect } from "vitest";
import { parseLayoutYaml, resolvePageSpec } from "../../src/config/loader.js";

describe("parseLayoutYaml", () => {
  it("parses a minimal valid layout", () => {
    const yaml = `
page_spec:
  preset: a5_portrait
zones:
  primitives:
    - type: ruled_lines
`;
    const config = parseLayoutYaml(yaml);
    expect(config.page_spec.preset).toBe("a5_portrait");
    expect(config.zones.primitives).toBeDefined();
  });

  it("substitutes variables", () => {
    const yaml = `
page_spec:
  preset: a5_portrait
global:
  line_color: "#FF0000"
zones:
  primitives:
    - type: ruled_lines
      color: "{line_color}"
`;
    const config = parseLayoutYaml(yaml);
    const prims = config.zones.primitives as Array<Record<string, unknown>>;
    expect(prims[0].color).toBe("#FF0000");
  });

  it("rejects missing page_spec", () => {
    const yaml = `
zones:
  primitives:
    - type: ruled_lines
`;
    expect(() => parseLayoutYaml(yaml)).toThrow();
  });
});

describe("resolvePageSpec", () => {
  it("resolves preset", () => {
    const config = parseLayoutYaml(`
page_spec:
  preset: a5_portrait
zones:
  primitives: []
`);
    const spec = resolvePageSpec(config);
    expect(spec.width).toBe(148);
    expect(spec.height).toBe(210);
  });

  it("resolves custom dimensions", () => {
    const config = parseLayoutYaml(`
page_spec:
  width_mm: 100
  height_mm: 150
  margin_top: 10
  margin_bottom: 10
  margin_left: 10
  margin_right: 10
zones:
  primitives: []
`);
    const spec = resolvePageSpec(config);
    expect(spec.width).toBe(100);
    expect(spec.height).toBe(150);
  });

  it("applies margin overrides to preset", () => {
    const config = parseLayoutYaml(`
page_spec:
  preset: a5_portrait
  margin_top: 25
zones:
  primitives: []
`);
    const spec = resolvePageSpec(config);
    expect(spec.margin_top).toBe(25);
    expect(spec.margin_bottom).toBe(15); // Default A5
  });
});
