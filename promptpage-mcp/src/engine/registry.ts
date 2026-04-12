/** HTML primitive registry -- maps names to HTML-generating functions. */

import { Rect } from "../specs/page-spec.js";

export type HtmlPrimitiveFunc = (rect: Rect, params: Record<string, unknown>) => string;

const REGISTRY = new Map<string, HtmlPrimitiveFunc>();

export function registerPrimitive(name: string, fn: HtmlPrimitiveFunc): void {
  if (REGISTRY.has(name)) {
    throw new Error(`HTML primitive '${name}' already registered`);
  }
  REGISTRY.set(name, fn);
}

export function getHtmlPrimitive(name: string): HtmlPrimitiveFunc {
  const fn = REGISTRY.get(name);
  if (!fn) {
    const available = Array.from(REGISTRY.keys()).sort().join(", ");
    throw new Error(`Unknown HTML primitive '${name}'. Available: ${available}`);
  }
  return fn;
}

export function listHtmlPrimitives(): string[] {
  return Array.from(REGISTRY.keys()).sort();
}
