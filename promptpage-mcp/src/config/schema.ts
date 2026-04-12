/** Zod schemas for layout YAML validation. */

import { z } from "zod";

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
  color: z.string().default("#999999"),
  align: z.string().default("center"),
  font: z.string().default("Helvetica"),
});

export const GlobalConfigSchema = z.object({
  accent_color: z.string().default("#333333"),
  line_color: z.string().default("#CCCCCC"),
  label_color: z.string().default("#666666"),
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

export type BindingConfig = z.infer<typeof BindingConfigSchema>;
export type PageSpecConfig = z.infer<typeof PageSpecConfigSchema>;
export type PageNumberConfig = z.infer<typeof PageNumberConfigSchema>;
export type GlobalConfig = z.infer<typeof GlobalConfigSchema>;
export type MetaConfig = z.infer<typeof MetaConfigSchema>;
export type LayoutConfig = z.infer<typeof LayoutConfigSchema>;
