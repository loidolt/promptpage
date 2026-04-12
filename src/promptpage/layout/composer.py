"""Layout composer — walks zone tree and dispatches primitives."""

from __future__ import annotations

from typing import Any

from promptpage.engine.drawing import DrawingEngine
from promptpage.engine.registry import get_primitive
from promptpage.layout.zone import resolve_zones
from promptpage.specs.page_spec import PageSpec, Rect
from promptpage.specs.validation import clamp_params


def compose(
    engine: DrawingEngine,
    spec: PageSpec,
    zones_config: dict[str, Any],
    *,
    page_num: int = 1,
    total_pages: int = 1,
    area_override: Rect | None = None,
) -> None:
    """Resolve the zone tree and render all primitives with clipping."""
    area = area_override if area_override is not None else spec.safe_area
    resolved = resolve_zones(
        zones_config, area,
        page_num=page_num, total_pages=total_pages,
    )

    for name, rect, primitives in resolved:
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

            # Look up and execute the primitive
            fn = get_primitive(prim_type)
            with engine.clipped(rect):
                fn(engine, rect, **params)
