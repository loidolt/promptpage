/** Built-in page size presets. */

import type { PageSpec } from "./page-spec.js";

export const PRESETS: Record<string, PageSpec> = {
  a4_portrait: {
    name: "A4 Portrait", width: 210, height: 297,
    margin_top: 20, margin_bottom: 20, margin_left: 20, margin_right: 20,
  },
  a4_landscape: {
    name: "A4 Landscape", width: 297, height: 210,
    margin_top: 15, margin_bottom: 15, margin_left: 20, margin_right: 20,
  },
  a5_portrait: {
    name: "A5 Portrait", width: 148, height: 210,
    margin_top: 15, margin_bottom: 15, margin_left: 15, margin_right: 15,
  },
  a5_landscape: {
    name: "A5 Landscape", width: 210, height: 148,
    margin_top: 12, margin_bottom: 12, margin_left: 15, margin_right: 15,
  },
  letter_portrait: {
    name: "US Letter Portrait", width: 215.9, height: 279.4,
    margin_top: 19, margin_bottom: 19, margin_left: 19, margin_right: 19,
  },
  half_letter: {
    name: "Half Letter", width: 139.7, height: 215.9,
    margin_top: 12, margin_bottom: 12, margin_left: 12, margin_right: 12,
  },
  pocket: {
    name: "Pocket", width: 89, height: 140,
    margin_top: 8, margin_bottom: 8, margin_left: 8, margin_right: 8,
  },
  b5_portrait: {
    name: "B5 Portrait", width: 176, height: 250,
    margin_top: 15, margin_bottom: 15, margin_left: 15, margin_right: 15,
  },
  b6_portrait: {
    name: "B6 Portrait", width: 125, height: 176,
    margin_top: 10, margin_bottom: 10, margin_left: 10, margin_right: 10,
  },
  travelers_regular: {
    name: "Traveler's Regular", width: 110, height: 210,
    margin_top: 10, margin_bottom: 10, margin_left: 10, margin_right: 10,
  },
  travelers_passport: {
    name: "Traveler's Passport", width: 89, height: 124,
    margin_top: 8, margin_bottom: 8, margin_left: 8, margin_right: 8,
  },
};

export function getPreset(name: string): PageSpec {
  const key = name.toLowerCase().replace(/-/g, "_").replace(/ /g, "_");
  const preset = PRESETS[key];
  if (!preset) {
    const available = Object.keys(PRESETS).sort().join(", ");
    throw new Error(`Unknown preset '${name}'. Available: ${available}`);
  }
  return { ...preset };
}

export function listPresets(): string[] {
  return Object.keys(PRESETS).sort();
}
