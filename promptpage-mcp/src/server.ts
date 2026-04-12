/** MCP server definition -- tools and resources for PromptPage. */

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";

import { LAYOUTS } from "./layouts/index.js";
import { parseLayoutYaml, resolvePageSpec, parseLayout } from "./config/loader.js";
import { renderLayoutToString, renderYamlToString } from "./output/render.js";
import { buildSchemaDocument } from "./schema/prompt-builder.js";
import { PRESETS } from "./specs/presets.js";
import { PRIMITIVE_DEFAULTS } from "./config/defaults.js";
import { PRIMITIVE_LIMITS } from "./specs/validation.js";
import { substituteVariables } from "./config/variables.js";
import yaml from "js-yaml";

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
        const raw = yaml.load(yamlStr) as Record<string, unknown>;
        const meta = (raw?.meta ?? {}) as Record<string, unknown>;
        return {
          id,
          name: (meta.name as string) ?? id,
          description: (meta.description as string) ?? "",
          tags: (meta.tags as string[]) ?? [],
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
    },
    async ({ layout, pages, overrides }) => {
      const yamlStr = LAYOUTS[layout];
      if (!yamlStr) {
        const available = Object.keys(LAYOUTS).sort().join(", ");
        return {
          content: [{
            type: "text",
            text: `Unknown layout '${layout}'. Available: ${available}`,
          }],
          isError: true,
        };
      }

      try {
        let raw = yaml.load(yamlStr) as Record<string, unknown>;

        // Apply overrides to global config
        if (overrides) {
          const globalConfig = (raw.global ?? {}) as Record<string, unknown>;
          raw = { ...raw, global: { ...globalConfig, ...overrides } };
        }

        // Re-substitute variables after overrides
        const globalConfig = (raw.global ?? {}) as Record<string, unknown>;
        const variables: Record<string, string> = {};
        for (const [k, v] of Object.entries(globalConfig)) {
          if (typeof v === "string") variables[k] = v;
          else if (typeof v === "number") variables[k] = String(v);
        }
        const substituted = substituteVariables(raw, variables) as Record<string, unknown>;

        const config = parseLayout(substituted);
        const html = renderLayoutToString(config, pages);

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
              },
            }),
          }],
        };
      } catch (err) {
        return {
          content: [{
            type: "text",
            text: `Error rendering layout: ${err instanceof Error ? err.message : String(err)}`,
          }],
          isError: true,
        };
      }
    },
  );

  server.tool(
    "render_custom",
    "Render a custom layout from a full YAML config string to self-contained, print-ready HTML",
    {
      yaml_config: z.string().describe("Complete layout YAML config"),
      pages: z.number().min(1).max(50).default(1).describe("Number of pages to render"),
    },
    async ({ yaml_config, pages }) => {
      try {
        const html = renderYamlToString(yaml_config, pages);
        const config = parseLayoutYaml(yaml_config);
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
              },
            }),
          }],
        };
      } catch (err) {
        return {
          content: [{
            type: "text",
            text: `Error rendering custom layout: ${err instanceof Error ? err.message : String(err)}`,
          }],
          isError: true,
        };
      }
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
    const raw = yaml.load(yamlStr) as Record<string, unknown>;
    const meta = (raw?.meta ?? {}) as Record<string, unknown>;
    const name = (meta.name as string) ?? id;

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
