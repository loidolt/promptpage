"""HTML layout composer — walks zone tree and generates HTML fragments."""

from __future__ import annotations

from typing import Any

from promptpage.engine.html_registry import get_html_primitive
from promptpage.layout.zone import resolve_zones
from promptpage.specs.page_spec import PageSpec, Rect
from promptpage.specs.validation import clamp_params


def compose_html(
    spec: PageSpec,
    zones_config: dict[str, Any],
    *,
    page_num: int = 1,
    total_pages: int = 1,
    area_override: Rect | None = None,
) -> list[tuple[Rect, str]]:
    """Resolve the zone tree and generate HTML fragments for each zone.

    Returns a list of (rect, html_content) pairs, where each rect defines
    the zone's absolute position and html_content is the concatenated HTML
    of all primitives in that zone.
    """
    area = area_override if area_override is not None else spec.safe_area
    resolved = resolve_zones(
        zones_config, area,
        page_num=page_num, total_pages=total_pages,
    )

    zone_fragments: list[tuple[Rect, str]] = []

    for name, rect, primitives in resolved:
        parts: list[str] = []

        for prim_config in primitives:
            prim_type = prim_config.get("type")
            if not prim_type:
                continue

            # Extract params (everything except "type")
            params = {k: v for k, v in prim_config.items() if k != "type"}

            # Inject page number context for page_number primitive
            if prim_type == "page_number":
                params.setdefault("_page_num", page_num)
                params.setdefault("_total_pages", total_pages)

            # Clamp values to valid ranges
            params = clamp_params(prim_type, params)

            # Look up and execute the HTML primitive
            fn = get_html_primitive(prim_type)
            html_fragment = fn(rect, **params)
            if html_fragment:
                parts.append(html_fragment)

        zone_fragments.append((rect, "\n".join(parts)))

    return zone_fragments
