/** Zod schemas for layout YAML validation. */

import { z } from "zod";

const HexColorSchema = z.string().regex(
  /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/,
  "Must be a valid hex color (e.g. #FFF, #FF0000, #FF000080)",
);

export const BindingConfigSchema = z.object({
  side: z.enum(["left", "right", "top"]).default("left"),
  gutter_mm: z.number().default(0),
});

export const PageSpecConfigSchema = z
  .object({
    preset: z.string().nullish(),
    width_mm: z.number().nullish(),
    height_mm: z.number().nullish(),
    margin_top: z.number().nullish(),
    margin_bottom: z.number().nullish(),
    margin_left: z.number().nullish(),
    margin_right: z.number().nullish(),
    binding: BindingConfigSchema.nullish(),
  })
  .refine(
    (data) => data.preset != null || (data.width_mm != null && data.height_mm != null),
    { message: "Either 'preset' or both 'width_mm' and 'height_mm' must be set" },
  );

export const PageNumberConfigSchema = z.object({
  enabled: z.boolean().default(false),
  format: z.string().default("{n}"),
  font_size: z.number().default(7),
  color: HexColorSchema.default("#999999"),
  align: z.string().default("center"),
  font: z.string().default("Helvetica"),
});

export const GlobalConfigSchema = z.object({
  accent_color: HexColorSchema.default("#333333"),
  line_color: HexColorSchema.default("#CCCCCC"),
  label_color: HexColorSchema.default("#666666"),
  label_font: z.string().default("Helvetica"),
  label_font_size: z.number().default(7),
  page_number: PageNumberConfigSchema.default({}),
}).passthrough(); // Allow extra variables

export const MetaConfigSchema = z.object({
  name: z.string().default(""),
  description: z.string().default(""),
  tags: z.array(z.string()).default([]),
  author: z.string().default(""),
});

export const LayoutConfigSchema = z.object({
  meta: MetaConfigSchema.default({}),
  page_spec: PageSpecConfigSchema,
  global: GlobalConfigSchema.default({}),
  decorations: z.array(z.record(z.unknown())).default([]),
  zones: z.record(z.unknown()),
});

export const SheetLayoutConfigSchema = z.object({
  sheet_preset: z.string().describe("Printer sheet size: letter, a4, legal, tabloid, a3"),
  printer_margin_mm: z.number().min(0).max(25).default(5).describe("Non-printable margin around sheet edges"),
  auto_rotate: z.boolean().default(true).describe("Auto-rotate templates to maximize pages per sheet"),
  show_dashed_lines: z.boolean().default(true).describe("Show dashed cut lines between pages"),
});

export type BindingConfig = z.infer<typeof BindingConfigSchema>;
export type PageSpecConfig = z.infer<typeof PageSpecConfigSchema>;
export type PageNumberConfig = z.infer<typeof PageNumberConfigSchema>;
export type GlobalConfig = z.infer<typeof GlobalConfigSchema>;
export type MetaConfig = z.infer<typeof MetaConfigSchema>;
export type LayoutConfig = z.infer<typeof LayoutConfigSchema>;
export type SheetLayoutInput = z.infer<typeof SheetLayoutConfigSchema>;
