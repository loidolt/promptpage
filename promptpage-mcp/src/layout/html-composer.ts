/** HTML layout composer -- walks zone tree and generates HTML fragments. */

import { getHtmlPrimitive } from "../engine/registry.js";
import { resolveZones } from "./zone.js";
import { Rect, safeArea, type PageSpec } from "../specs/page-spec.js";
import { clampParams } from "../specs/validation.js";

export function composeHtml(
  spec: PageSpec,
  zonesConfig: Record<string, unknown>,
  pageNum: number = 1,
  totalPages: number = 1,
  areaOverride?: Rect,
): [Rect, string][] {
  const area = areaOverride ?? safeArea(spec);
  const resolved = resolveZones(zonesConfig, area, pageNum, totalPages);

  const zoneFragments: [Rect, string][] = [];

  for (const [name, rect, primitives] of resolved) {
    const parts: string[] = [];

    for (const primConfig of primitives) {
      const primType = primConfig.type as string | undefined;
      if (!primType) continue;

      // Extract params (everything except "type")
      const params: Record<string, unknown> = {};
      for (const [k, v] of Object.entries(primConfig)) {
        if (k !== "type") params[k] = v;
      }

      // Inject page number context for page_number primitive
      if (primType === "page_number") {
        if (!("_page_num" in params)) params._page_num = pageNum;
        if (!("_total_pages" in params)) params._total_pages = totalPages;
      }

      // Clamp values to valid ranges
      const clampedParams = clampParams(primType, params);

      // Look up and execute the HTML primitive
      const fn = getHtmlPrimitive(primType);
      const htmlFragment = fn(rect, clampedParams);
      if (htmlFragment) {
        parts.push(htmlFragment);
      }
    }

    zoneFragments.push([rect, parts.join("\n")]);
  }

  return zoneFragments;
}
