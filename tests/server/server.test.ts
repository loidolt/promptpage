import { describe, it, expect } from "vitest";
import { createServer, handleRenderTemplate, handleRenderCustom } from "../../src/server.js";

describe("createServer", () => {
  it("creates an MCP server instance", () => {
    const server = createServer();
    expect(server).toBeDefined();
  });
});

import { LAYOUTS } from "../../src/layouts/index.js";
import { renderYamlToString, renderLayoutToString } from "../../src/output/render.js";
import { parseLayoutYaml, resolvePageSpec } from "../../src/config/loader.js";
import { buildSchemaDocument } from "../../src/schema/prompt-builder.js";
import { PRESETS } from "../../src/specs/presets.js";
import { SHEET_PRESETS } from "../../src/specs/sheet-presets.js";
import { PRIMITIVE_DEFAULTS } from "../../src/config/defaults.js";
import yaml from "js-yaml";

describe("list_layouts (underlying data)", () => {
  it("exposes all built-in layouts with metadata", () => {
    const layouts = Object.entries(LAYOUTS).map(([id, yamlStr]) => {
      const raw = yaml.load(yamlStr) as Record<string, unknown>;
      const meta = raw.meta as Record<string, unknown> | undefined;
      return { id, name: meta?.name, description: meta?.description };
    });

    expect(layouts.length).toBeGreaterThanOrEqual(20);
    for (const layout of layouts) {
      expect(layout.id).toBeTruthy();
      expect(layout.name).toBeTruthy();
    }
  });
});

describe("list_page_sizes (underlying data)", () => {
  it("has standard presets", () => {
    const ids = Object.keys(PRESETS);
    expect(ids).toContain("a4_portrait");
    expect(ids).toContain("a5_portrait");
    expect(ids).toContain("letter_portrait");
  });

  it("presets have valid dimensions", () => {
    for (const spec of Object.values(PRESETS)) {
      expect(spec.width).toBeGreaterThan(0);
      expect(spec.height).toBeGreaterThan(0);
      expect(spec.margin_top).toBeGreaterThanOrEqual(0);
    }
  });
});

describe("list_sheet_sizes (underlying data)", () => {
  it("has standard sheet presets", () => {
    const ids = Object.keys(SHEET_PRESETS);
    expect(ids.length).toBeGreaterThanOrEqual(1);
    for (const spec of Object.values(SHEET_PRESETS)) {
      expect(spec.width).toBeGreaterThan(0);
      expect(spec.height).toBeGreaterThan(0);
    }
  });
});

describe("get_layout_schema (underlying function)", () => {
  it("builds a non-empty schema document", () => {
    const schema = buildSchemaDocument();
    expect(schema.length).toBeGreaterThan(100);
    expect(schema).toContain("ruled_lines");
    expect(schema).toContain("dot_grid");
  });
});

describe("primitives resource (underlying data)", () => {
  it("has defaults for all expected primitives", () => {
    const names = Object.keys(PRIMITIVE_DEFAULTS);
    expect(names).toContain("ruled_lines");
    expect(names).toContain("dot_grid");
    expect(names).toContain("graph_grid");
    expect(names).toContain("checkbox_column");
    expect(names).toContain("label");
    expect(names).toContain("music_staff");
  });
});

describe("handleRenderTemplate", () => {
  it("renders a valid layout", () => {
    const result = handleRenderTemplate("ruled", 1);
    expect(result.isError).toBeUndefined();
    const parsed = JSON.parse(result.content[0].text);
    expect(parsed.html).toContain("<!DOCTYPE html>");
    expect(parsed.metadata.name).toBeTruthy();
  });

  it("returns error for unknown layout", () => {
    const result = handleRenderTemplate("nonexistent_layout", 1);
    expect(result.isError).toBe(true);
    expect(result.content[0].text).toContain("Unknown layout");
    expect(result.content[0].text).toContain("nonexistent_layout");
  });

  it("applies global config overrides", () => {
    const result = handleRenderTemplate("ruled", 1, { accent_color: "#FF0000" });
    expect(result.isError).toBeUndefined();
    const parsed = JSON.parse(result.content[0].text);
    expect(parsed.html).toContain("<!DOCTYPE html>");
  });

  it("handles empty overrides", () => {
    const result = handleRenderTemplate("ruled", 1, {});
    expect(result.isError).toBeUndefined();
  });

  it("renders multiple pages", () => {
    const result = handleRenderTemplate("ruled", 3);
    expect(result.isError).toBeUndefined();
    const parsed = JSON.parse(result.content[0].text);
    // Should contain 3 page divs
    const pageMatches = parsed.html.match(/class="page"/g);
    expect(pageMatches).toHaveLength(3);
  });

  it("renders with sheet layout", () => {
    const result = handleRenderTemplate("ruled", 2, undefined, {
      sheet_preset: "letter",
      printer_margin_mm: 5,
      auto_rotate: true,
      show_dashed_lines: true,
    });
    expect(result.isError).toBeUndefined();
    const parsed = JSON.parse(result.content[0].text);
    expect(parsed.metadata.sheet_layout).toBeDefined();
    expect(parsed.metadata.sheet_layout.pages_per_sheet).toBeGreaterThan(0);
    expect(parsed.metadata.sheet_layout.grid).toBeTruthy();
  });

  it("renders all built-in layouts without error", () => {
    for (const id of Object.keys(LAYOUTS)) {
      const result = handleRenderTemplate(id, 1);
      expect(result.isError).toBeUndefined();
    }
  });
});

describe("handleRenderCustom", () => {
  it("renders valid custom YAML", () => {
    const customYaml = `
page_spec:
  preset: a5_portrait
zones:
  primitives:
    - type: dot_grid
      spacing_mm: 5
`;
    const result = handleRenderCustom(customYaml, 1);
    expect(result.isError).toBeUndefined();
    const parsed = JSON.parse(result.content[0].text);
    expect(parsed.html).toContain("<!DOCTYPE html>");
  });

  it("returns error for invalid YAML", () => {
    const result = handleRenderCustom("not: { valid: yaml: config", 1);
    expect(result.isError).toBe(true);
    expect(result.content[0].text).toContain("Error rendering custom layout");
  });

  it("returns error for YAML missing required fields", () => {
    const result = handleRenderCustom("nothing: here", 1);
    expect(result.isError).toBe(true);
  });

  it("renders with sheet layout", () => {
    const customYaml = `
page_spec:
  preset: a5_portrait
zones:
  primitives:
    - type: ruled_lines
`;
    const result = handleRenderCustom(customYaml, 2, {
      sheet_preset: "letter",
    });
    expect(result.isError).toBeUndefined();
    const parsed = JSON.parse(result.content[0].text);
    expect(parsed.metadata.sheet_layout).toBeDefined();
    expect(parsed.metadata.sheet_layout.pages_per_sheet).toBeGreaterThan(0);
  });
});
