import { describe, it, expect } from "vitest";
import { renderYamlToString, renderLayoutToString } from "../../src/output/render.js";
import { parseLayoutYaml } from "../../src/config/loader.js";
import { LAYOUTS } from "../../src/layouts/index.js";

describe("renderYamlToString", () => {
  it("renders a minimal layout to valid HTML", () => {
    const yaml = `
page_spec:
  preset: a5_portrait
zones:
  primitives:
    - type: ruled_lines
      spacing_mm: 7
`;
    const html = renderYamlToString(yaml);
    expect(html).toContain("<!DOCTYPE html>");
    expect(html).toContain("148mm");
    expect(html).toContain("210mm");
    expect(html).toContain("repeating-linear-gradient");
    expect(html).toContain('class="page"');
  });

  it("renders multiple pages", () => {
    const yaml = `
page_spec:
  preset: a5_portrait
global:
  page_number:
    enabled: true
    format: "Page {n} of {total}"
zones:
  primitives:
    - type: ruled_lines
`;
    const html = renderYamlToString(yaml, 3);
    expect(html).toContain("Page 1 of 3");
    expect(html).toContain("Page 2 of 3");
    expect(html).toContain("Page 3 of 3");
  });

  it("renders decorations", () => {
    const yaml = `
page_spec:
  preset: a5_portrait
decorations:
  - type: accent_stripe
    side: top
    width_mm: 2
    color: "#3B6B8A"
zones:
  primitives:
    - type: ruled_lines
`;
    const html = renderYamlToString(yaml);
    expect(html).toContain("background:#3B6B8A");
  });

  it("handles variable substitution in rendering", () => {
    const yaml = `
page_spec:
  preset: a5_portrait
global:
  my_color: "#FF0000"
zones:
  primitives:
    - type: label
      text: "Test"
      color: "{my_color}"
`;
    const html = renderYamlToString(yaml);
    expect(html).toContain("color:#FF0000");
  });
});

describe("Built-in layouts", () => {
  const layoutIds = Object.keys(LAYOUTS);

  it("has 21 built-in layouts", () => {
    expect(layoutIds.length).toBe(21);
  });

  it.each(layoutIds)("renders %s without error", (id) => {
    const yaml = LAYOUTS[id];
    const html = renderYamlToString(yaml);
    expect(html).toContain("<!DOCTYPE html>");
    expect(html).toContain('class="page"');
    expect(html.length).toBeGreaterThan(500);
  });
});
