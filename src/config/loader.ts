/** YAML config loading with variable substitution and validation. */

import yaml from "js-yaml";
import { LayoutConfigSchema, type LayoutConfig } from "./schema.js";
import { substituteVariables } from "./variables.js";
import { type PageSpec } from "../specs/page-spec.js";
import { getPreset } from "../specs/presets.js";
import { withBinding } from "../specs/page-spec.js";

export function parseLayoutYaml(yamlStr: string): LayoutConfig {
  const raw = yaml.load(yamlStr) as Record<string, unknown>;
  if (!raw || typeof raw !== "object") {
    throw new Error("Invalid YAML: expected an object");
  }
  return parseLayout(raw);
}

export function parseLayout(raw: Record<string, unknown>): LayoutConfig {
  const globalConfig = (raw.global as Record<string, unknown>) ?? {};
  const variables = extractVariables(globalConfig);
  const substituted = substituteVariables(raw, variables) as Record<string, unknown>;
  return LayoutConfigSchema.parse(substituted);
}

export function resolvePageSpec(config: LayoutConfig): PageSpec {
  const psc = config.page_spec;

  let spec: PageSpec;

  if (psc.preset) {
    spec = getPreset(psc.preset);

    // Apply margin overrides if provided
    if (psc.margin_top != null) spec = { ...spec, margin_top: psc.margin_top };
    if (psc.margin_bottom != null) spec = { ...spec, margin_bottom: psc.margin_bottom };
    if (psc.margin_left != null) spec = { ...spec, margin_left: psc.margin_left };
    if (psc.margin_right != null) spec = { ...spec, margin_right: psc.margin_right };
  } else {
    spec = {
      name: config.meta.name || "Custom",
      width: psc.width_mm!,
      height: psc.height_mm!,
      margin_top: psc.margin_top ?? 15,
      margin_bottom: psc.margin_bottom ?? 15,
      margin_left: psc.margin_left ?? 15,
      margin_right: psc.margin_right ?? 15,
    };
  }

  // Apply binding gutter
  if (psc.binding) {
    spec = withBinding(spec, psc.binding.side, psc.binding.gutter_mm);
  }

  return spec;
}

function extractVariables(globalConfig: Record<string, unknown>): Record<string, string> {
  const variables: Record<string, string> = {};
  for (const [key, value] of Object.entries(globalConfig)) {
    if (typeof value === "string") {
      variables[key] = value;
    } else if (typeof value === "number") {
      variables[key] = String(value);
    }
  }
  return variables;
}
