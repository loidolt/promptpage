/** MCP server definition -- tools and resources for PromptPage. */

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";

import { LAYOUTS } from "./layouts/index.js";
import { parseLayoutYaml, resolvePageSpec, parseLayout } from "./config/loader.js";
import type { LayoutConfig } from "./config/schema.js";
import { renderLayoutToString, renderYamlToString, renderLayoutForSheet } from "./output/render.js";
import { buildSchemaDocument } from "./schema/prompt-builder.js";
import { PRESETS } from "./specs/presets.js";
import { SHEET_PRESETS, getSheetPreset } from "./specs/sheet-presets.js";
import { PRIMITIVE_DEFAULTS } from "./config/defaults.js";
import { PRIMITIVE_LIMITS } from "./specs/validation.js";
import { substituteVariables } from "./config/variables.js";
import { SheetLayoutConfigSchema } from "./config/schema.js";
import { computeArrangement, type SheetLayoutConfig } from "./output/sheet-layout.js";
import yaml from "js-yaml";

export function isRecord(v: unknown): v is Record<string, unknown> {
  return v !== null && typeof v === "object" && !Array.isArray(v);
}

/** Result type for tool handlers. */
export interface ToolResult {
  [key: string]: unknown;
  content: { type: "text"; text: string }[];
  isError?: boolean;
}

/** Sheet layout input from tool parameters. */
interface SheetLayoutInput {
  sheet_preset: string;
  printer_margin_mm?: number;
  auto_rotate?: boolean;
  show_dashed_lines?: boolean;
}

/** Render pages onto printer sheets with cut marks and compute arrangement metadata. */
function renderForSheet(
  config: LayoutConfig,
  pages: number,
  sheet_layout: SheetLayoutInput,
): { html: string; sheetMeta: Record<string, unknown> } {
  const sheetSpec = getSheetPreset(sheet_layout.sheet_preset);
  const templateSpec = resolvePageSpec(config);
  const slConfig: SheetLayoutConfig = {
    sheet: sheetSpec,
    printerMarginMm: sheet_layout.printer_margin_mm ?? 5,
    autoRotate: sheet_layout.auto_rotate ?? true,
    cutMarkLengthMm: 5,
    cutMarkOffsetMm: 2,
    showDashedLines: sheet_layout.show_dashed_lines ?? true,
  };
  const html = renderLayoutForSheet(config, pages, slConfig);
  const arr = computeArrangement(
    sheetSpec, templateSpec.width, templateSpec.height,
    slConfig.printerMarginMm, slConfig.autoRotate,
  );
  const sheetMeta = {
    sheet: sheetSpec.name,
    pages_per_sheet: arr.pagesPerSheet,
    total_sheets: Math.ceil(pages / arr.pagesPerSheet),
    rotated: arr.rotated,
    grid: `${arr.cols}x${arr.rows}`,
  };
  return { html, sheetMeta };
}

/** Build a successful tool result with layout metadata. */
function buildSuccessResult(
  config: LayoutConfig,
  html: string,
  sheetMeta?: Record<string, unknown>,
): ToolResult {
  const meta = config.meta;
  return {
    content: [{
      type: "text",
      text: JSON.stringify({
        html,
        metadata: {
          name: meta.name,
          description: meta.description,
          tags: meta.tags,
          ...(sheetMeta ? { sheet_layout: sheetMeta } : {}),
        },
      }),
    }],
  };
}

/** Core logic for the render_template tool handler. */
export function handleRenderTemplate(
  layout: string,
  pages: number,
  overrides?: Record<string, unknown>,
  sheet_layout?: SheetLayoutInput,
): ToolResult {
  const yamlStr = LAYOUTS[layout];
  if (!yamlStr) {
    const available = Object.keys(LAYOUTS).sort().join(", ");
    return {
      content: [{ type: "text", text: `Unknown layout '${layout}'. Available: ${available}` }],
      isError: true,
    };
  }

  try {
    const loaded = yaml.load(yamlStr);
    let raw = isRecord(loaded) ? loaded : {};

    if (overrides) {
      const globalConfig = isRecord(raw.global) ? raw.global : {};
      raw = { ...raw, global: { ...globalConfig, ...overrides } };
    }

    const globalConfig = isRecord(raw.global) ? raw.global : {};
    const variables: Record<string, string> = {};
    for (const [k, v] of Object.entries(globalConfig)) {
      if (typeof v === "string") variables[k] = v;
      else if (typeof v === "number") variables[k] = String(v);
    }
    const substituted = substituteVariables(raw, variables);
    if (!isRecord(substituted)) throw new Error("Variable substitution produced invalid config");

    const config = parseLayout(substituted);

    if (sheet_layout) {
      const { html, sheetMeta } = renderForSheet(config, pages, sheet_layout);
      return buildSuccessResult(config, html, sheetMeta);
    }

    const html = renderLayoutToString(config, pages);
    return buildSuccessResult(config, html);
  } catch (err) {
    return {
      content: [{
        type: "text",
        text: `Error rendering layout: ${err instanceof Error ? err.message : String(err)}`,
      }],
      isError: true,
    };
  }
}

/** Core logic for the render_custom tool handler. */
export function handleRenderCustom(
  yaml_config: string,
  pages: number,
  sheet_layout?: SheetLayoutInput,
): ToolResult {
  try {
    const config = parseLayoutYaml(yaml_config);

    if (sheet_layout) {
      const { html, sheetMeta } = renderForSheet(config, pages, sheet_layout);
      return buildSuccessResult(config, html, sheetMeta);
    }

    const html = renderYamlToString(yaml_config, pages);
    return buildSuccessResult(config, html);
  } catch (err) {
    return {
      content: [{
        type: "text",
        text: `Error rendering custom layout: ${err instanceof Error ? err.message : String(err)}`,
      }],
      isError: true,
    };
  }
}

export function createServer(): McpServer {
  const server = new McpServer({
    name: "PromptPage",
    version: "0.1.0",
  });

  // --- Tools ---

  server.tool(
    "list_layouts",
    "List all available built-in layout templates with metadata",
    {},
    async () => {
      const layouts = Object.entries(LAYOUTS).map(([id, yamlStr]) => {
        const raw = yaml.load(yamlStr);
        const rawObj = isRecord(raw) ? raw : {};
        const meta = isRecord(rawObj.meta) ? rawObj.meta : {};
        return {
          id,
          name: typeof meta.name === "string" ? meta.name : id,
          description: typeof meta.description === "string" ? meta.description : "",
          tags: Array.isArray(meta.tags) ? meta.tags as string[] : [],
        };
      });

      return {
        content: [{ type: "text", text: JSON.stringify({ layouts }, null, 2) }],
      };
    },
  );

  server.tool(
    "list_page_sizes",
    "List available page size presets with dimensions and margins",
    {},
    async () => {
      const presets = Object.entries(PRESETS)
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([id, spec]) => ({
          id,
          name: spec.name,
          width_mm: spec.width,
          height_mm: spec.height,
          margins: {
            top: spec.margin_top,
            bottom: spec.margin_bottom,
            left: spec.margin_left,
            right: spec.margin_right,
          },
        }));

      return {
        content: [{ type: "text", text: JSON.stringify({ presets }, null, 2) }],
      };
    },
  );

  server.tool(
    "get_layout_schema",
    "Get the full YAML schema reference (primitives catalog, zone grammar, examples) for AI-driven layout generation. Feed this to your LLM to generate valid PromptPage YAML configs.",
    {},
    async () => {
      const schema = buildSchemaDocument();
      return {
        content: [{ type: "text", text: schema }],
      };
    },
  );

  server.tool(
    "render_template",
    "Render a built-in layout template to self-contained, print-ready HTML",
    {
      layout: z.string().describe("Built-in layout ID (e.g. 'daily_planner', 'cornell_notes')"),
      pages: z.number().min(1).max(50).default(1).describe("Number of pages to render"),
      overrides: z
        .record(z.unknown())
        .optional()
        .describe("Optional overrides for global config (colors, etc.)"),
      sheet_layout: SheetLayoutConfigSchema.optional().describe(
        "Arrange template pages onto printer sheets with cut marks. Use when the template size is smaller than the paper you're printing on (e.g. A5 templates on US Letter paper).",
      ),
    },
    async ({ layout, pages, overrides, sheet_layout }) => {
      return handleRenderTemplate(layout, pages, overrides, sheet_layout);
    },
  );

  server.tool(
    "render_custom",
    "Render a custom layout from a full YAML config string to self-contained, print-ready HTML",
    {
      yaml_config: z.string().describe("Complete layout YAML config"),
      pages: z.number().min(1).max(50).default(1).describe("Number of pages to render"),
      sheet_layout: SheetLayoutConfigSchema.optional().describe(
        "Arrange template pages onto printer sheets with cut marks. Use when the template size is smaller than the paper you're printing on.",
      ),
    },
    async ({ yaml_config, pages, sheet_layout }) => {
      return handleRenderCustom(yaml_config, pages, sheet_layout);
    },
  );

  server.tool(
    "list_sheet_sizes",
    "List available printer sheet sizes for arranging templates onto printable sheets",
    {},
    async () => {
      const sheets = Object.entries(SHEET_PRESETS)
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([id, spec]) => ({
          id,
          name: spec.name,
          width_mm: spec.width,
          height_mm: spec.height,
        }));

      return {
        content: [{ type: "text", text: JSON.stringify({ sheets }, null, 2) }],
      };
    },
  );

  // --- Resources ---

  server.resource(
    "primitives",
    "promptpage://primitives",
    { description: "Full primitive reference documentation with parameters, defaults, and ranges" },
    async (uri: URL) => {
      const lines: string[] = ["# PromptPage Primitives Reference\n"];

      for (const name of Object.keys(PRIMITIVE_DEFAULTS).sort()) {
        const defaults = PRIMITIVE_DEFAULTS[name];
        const limits = PRIMITIVE_LIMITS[name] ?? {};

        lines.push(`## ${name}\n`);
        lines.push("| Parameter | Default | Range |");
        lines.push("|-----------|---------|-------|");

        for (const [param, defaultVal] of Object.entries(defaults)) {
          let rangeStr = "";
          if (param in limits) {
            const [lo, hi] = limits[param];
            rangeStr = `${lo}–${hi}`;
          }
          lines.push(`| ${param} | ${JSON.stringify(defaultVal)} | ${rangeStr} |`);
        }
        lines.push("");
      }

      return {
        contents: [{
          uri: uri.href,
          mimeType: "text/markdown",
          text: lines.join("\n"),
        }],
      };
    },
  );

  // Resource templates for individual layouts
  for (const [id, yamlStr] of Object.entries(LAYOUTS)) {
    const raw = yaml.load(yamlStr);
    const rawObj = isRecord(raw) ? raw : {};
    const meta = isRecord(rawObj.meta) ? rawObj.meta : {};
    const name = typeof meta.name === "string" ? meta.name : id;

    server.resource(
      `layout-${id}`,
      `promptpage://layouts/${id}`,
      { description: `YAML source for the "${name}" layout template` },
      async (uri: URL) => {
        return {
          contents: [{
            uri: uri.href,
            mimeType: "text/yaml",
            text: yamlStr,
          }],
        };
      },
    );
  }

  return server;
}
