/** Top-level rendering pipeline: YAML config -> HTML string. */

// Ensure all primitives are registered
import "../engine/primitives/index.js";

import { parseLayoutYaml, parseLayout, resolvePageSpec } from "../config/loader.js";
import type { LayoutConfig } from "../config/schema.js";
import {
  buildDocument,
  buildPage,
  renderPageNumber,
} from "../engine/html-engine.js";
import { getHtmlPrimitive } from "../engine/registry.js";
import { composeHtml } from "../layout/html-composer.js";
import { PT_TO_MM, safeArea, type PageSpec, type Rect } from "../specs/page-spec.js";
import { clampParams } from "../specs/validation.js";
import { arrangeOnSheets, type SheetLayoutConfig } from "./sheet-layout.js";

export function renderPageHtml(
  spec: PageSpec,
  zonesConfig: Record<string, unknown>,
  decorations: Record<string, unknown>[] | undefined,
  pageNum: number,
  totalPages: number,
  pageNumberConfig: Record<string, unknown> | null,
): string {
  // Compute content area -- inset from bottom if page number is enabled
  let contentArea: Rect | undefined;
  if (pageNumberConfig?.enabled) {
    const pnFontSize = (pageNumberConfig.font_size as number) ?? 7;
    const pnReserveMm = pnFontSize * PT_TO_MM + 4;
    contentArea = safeArea(spec).inset(0, 0, pnReserveMm, 0);
  }

  // Render decorations
  const decoFragments: [Rect, string][] = [];
  if (decorations) {
    const sa = safeArea(spec);
    for (const deco of decorations) {
      const decoType = deco.type as string | undefined;
      if (!decoType) continue;
      const params: Record<string, unknown> = {};
      for (const [k, v] of Object.entries(deco)) {
        if (k !== "type") params[k] = v;
      }
      const clampedParams = clampParams(decoType, params);
      const fn = getHtmlPrimitive(decoType);
      const htmlFragment = fn(sa, clampedParams);
      if (htmlFragment) {
        decoFragments.push([sa, htmlFragment]);
      }
    }
  }

  // Render zones
  const zoneFragments = composeHtml(
    spec, zonesConfig, pageNum, totalPages, contentArea,
  );

  // Render page number
  let pnHtml = "";
  if (pageNumberConfig) {
    pnHtml = renderPageNumber(spec, pageNumberConfig, pageNum, totalPages);
  }

  return buildPage(spec, zoneFragments, decoFragments, pnHtml);
}

export function renderLayoutToString(
  config: LayoutConfig,
  pages: number = 1,
): string {
  const spec = resolvePageSpec(config);

  let pnConfig: Record<string, unknown> | null = null;
  if (config.global?.page_number) {
    pnConfig = { ...config.global.page_number };
  }

  const pageHtmls: string[] = [];
  for (let i = 0; i < pages; i++) {
    const pageHtml = renderPageHtml(
      spec,
      config.zones,
      config.decorations,
      i + 1,
      pages,
      pnConfig,
    );
    pageHtmls.push(pageHtml);
  }

  return buildDocument(pageHtmls, spec);
}

export function renderYamlToString(yamlStr: string, pages: number = 1): string {
  const config = parseLayoutYaml(yamlStr);
  return renderLayoutToString(config, pages);
}

export function renderLayoutForSheet(
  config: LayoutConfig,
  pages: number,
  sheetConfig: SheetLayoutConfig,
): string {
  const spec = resolvePageSpec(config);

  let pnConfig: Record<string, unknown> | null = null;
  if (config.global?.page_number) {
    pnConfig = { ...config.global.page_number };
  }

  const pageHtmls: string[] = [];
  for (let i = 0; i < pages; i++) {
    const pageHtml = renderPageHtml(
      spec,
      config.zones,
      config.decorations,
      i + 1,
      pages,
      pnConfig,
    );
    pageHtmls.push(pageHtml);
  }

  return arrangeOnSheets(pageHtmls, spec, sheetConfig);
}
