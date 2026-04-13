/** Zone tree -- recursive subdivision of the page safe area into named rectangles. */

import { Rect } from "../specs/page-spec.js";

export type ResolvedZone = [string, Rect, Record<string, unknown>[]];

export function resolveZones(
  zoneConfig: Record<string, unknown>,
  available: Rect,
  pageNum: number = 1,
  totalPages: number = 1,
): ResolvedZone[] {
  return resolve(zoneConfig, available, "root", pageNum, totalPages);
}

function resolve(
  node: Record<string, unknown>,
  rect: Rect,
  defaultName: string,
  pageNum: number,
  totalPages: number,
): ResolvedZone[] {
  // Check conditional "only" filter
  const only = node.only as string | undefined;
  if (only && !checkCondition(only, pageNum, totalPages)) {
    return [];
  }

  const splitDir = node.split as string | undefined;

  if (!splitDir) {
    // Leaf zone -- apply padding and return primitives
    const primitives = (node.primitives as Record<string, unknown>[]) ?? [];
    const padding = node.padding_mm;

    let paddedRect = rect;
    if (padding != null) {
      if (typeof padding === "number") {
        paddedRect = rect.inset(padding, padding, padding, padding);
      } else if (Array.isArray(padding)) {
        const [top, right, bottom, left] = normalizePadding(padding as number[]);
        paddedRect = rect.inset(top, right, bottom, left);
      }
    }
    return [[defaultName, paddedRect, primitives]];
  }

  // Split zone -- compute child rects and recurse
  const children = node.children as Record<string, unknown> | unknown[] | undefined;
  if (!children) return [];

  const [childNames, childNodes] = extractChildren(children);
  const childRects = computeSplits(splitDir, node, rect, childNames.length);

  if (childRects.length < childNames.length) {
    throw new Error(
      `Zone split produced ${childRects.length} rects but ${childNames.length} children exist`,
    );
  }

  const results: ResolvedZone[] = [];
  for (let i = 0; i < childNames.length; i++) {
    results.push(
      ...resolve(childNodes[i], childRects[i], childNames[i], pageNum, totalPages),
    );
  }
  return results;
}

function checkCondition(only: string, pageNum: number, totalPages: number): boolean {
  const cond = only.toLowerCase().trim();
  switch (cond) {
    case "odd": return pageNum % 2 === 1;
    case "even": return pageNum % 2 === 0;
    case "first": return pageNum === 1;
    case "last": return pageNum === totalPages;
    case "not_first": return pageNum !== 1;
    case "not_last": return pageNum !== totalPages;
    default: return true;
  }
}

function extractChildren(
  children: Record<string, unknown> | unknown[],
): [string[], Record<string, unknown>[]] {
  if (Array.isArray(children)) {
    const names: string[] = [];
    const nodes: Record<string, unknown>[] = [];
    for (let i = 0; i < children.length; i++) {
      const child = children[i] as Record<string, unknown>;
      if (child && typeof child === "object") {
        names.push((child.name as string) ?? `zone_${i}`);
        nodes.push(child);
      }
    }
    return [names, nodes];
  }

  return [
    Object.keys(children),
    Object.values(children) as Record<string, unknown>[],
  ];
}

function computeSplits(
  direction: string,
  node: Record<string, unknown>,
  rect: Rect,
  childCount: number,
): Rect[] {
  const at = node.at;
  const atMm = node.at_mm;
  const equal = node.equal;
  const ratio = node.ratio;

  if (at != null) return percentageSplit(direction, rect, at as string | number);
  if (atMm != null) return mmSplit(direction, rect, atMm as number);
  if (equal != null) return equalSplit(direction, rect, equal as number);
  if (ratio != null) return ratioSplit(direction, rect, ratio as number[]);

  // Default: equal split among children
  return equalSplit(direction, rect, childCount);
}

function percentageSplit(direction: string, rect: Rect, pct: string | number): Rect[] {
  let pctNum: number;
  if (typeof pct === "string") {
    pctNum = parseFloat(pct.replace("%", ""));
  } else {
    pctNum = pct;
  }
  if (isNaN(pctNum)) {
    throw new Error(`Invalid percentage value: ${pct}`);
  }

  if (direction === "horizontal") {
    const offset = rect.height * pctNum / 100.0;
    return [...rect.splitHorizontal(offset)];
  } else {
    const offset = rect.width * pctNum / 100.0;
    return [...rect.splitVertical(offset)];
  }
}

function mmSplit(direction: string, rect: Rect, mm: number): Rect[] {
  if (direction === "horizontal") {
    return [...rect.splitHorizontal(mm)];
  } else {
    return [...rect.splitVertical(mm)];
  }
}

function equalSplit(direction: string, rect: Rect, n: number): Rect[] {
  if (n <= 0) return [];
  const results: Rect[] = [];
  if (direction === "horizontal") {
    const h = rect.height / n;
    for (let i = 0; i < n; i++) {
      results.push(new Rect(rect.x, rect.y + i * h, rect.width, h));
    }
  } else {
    const w = rect.width / n;
    for (let i = 0; i < n; i++) {
      results.push(new Rect(rect.x + i * w, rect.y, w, rect.height));
    }
  }
  return results;
}

function ratioSplit(direction: string, rect: Rect, ratio: number[]): Rect[] {
  const total = ratio.reduce((a, b) => a + b, 0);
  if (total <= 0) return [];
  const results: Rect[] = [];

  if (direction === "horizontal") {
    let offset = rect.y;
    for (const r of ratio) {
      const h = (rect.height * r) / total;
      results.push(new Rect(rect.x, offset, rect.width, h));
      offset += h;
    }
  } else {
    let offset = rect.x;
    for (const r of ratio) {
      const w = (rect.width * r) / total;
      results.push(new Rect(offset, rect.y, w, rect.height));
      offset += w;
    }
  }
  return results;
}

function normalizePadding(pad: number[]): [number, number, number, number] {
  if (pad.length === 1) return [pad[0], pad[0], pad[0], pad[0]];
  if (pad.length === 2) return [pad[0], pad[1], pad[0], pad[1]];
  if (pad.length === 3) return [pad[0], pad[1], pad[2], pad[1]];
  if (pad.length >= 4) return [pad[0], pad[1], pad[2], pad[3]];
  return [0, 0, 0, 0];
}
