/** Printer sheet size presets -- the physical paper you print ON. */

export interface SheetSpec {
  name: string;
  width: number;  // mm
  height: number; // mm
}

export const SHEET_PRESETS: Record<string, SheetSpec> = {
  letter: { name: "US Letter", width: 215.9, height: 279.4 },
  a4: { name: "A4", width: 210, height: 297 },
  legal: { name: "US Legal", width: 215.9, height: 355.6 },
  tabloid: { name: "Tabloid", width: 279.4, height: 431.8 },
  a3: { name: "A3", width: 297, height: 420 },
};

export function getSheetPreset(name: string): SheetSpec {
  const key = name.toLowerCase().replace(/-/g, "_").replace(/ /g, "_");
  const preset = SHEET_PRESETS[key];
  if (!preset) {
    const available = Object.keys(SHEET_PRESETS).sort().join(", ");
    throw new Error(`Unknown sheet preset '${name}'. Available: ${available}`);
  }
  return { ...preset };
}

export function listSheetPresets(): string[] {
  return Object.keys(SHEET_PRESETS).sort();
}
