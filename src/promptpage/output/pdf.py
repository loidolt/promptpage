"""PDF rendering — single-page and multi-page output."""

from __future__ import annotations

from pathlib import Path
from typing import Any

from reportlab.pdfgen.canvas import Canvas

# Ensure all primitives are registered
import promptpage.engine.primitives  # noqa: F401
from promptpage.config.loader import LayoutConfig, resolve_page_spec
from promptpage.engine.drawing import DrawingEngine
from promptpage.layout.composer import compose
from promptpage.specs.page_spec import PT_TO_MM, PageSpec


def render_page(
    canvas: Canvas,
    spec: PageSpec,
    zones_config: dict[str, Any],
    *,
    decorations: list[dict] | None = None,
    page_num: int = 1,
    total_pages: int = 1,
    page_number_config: dict | None = None,
) -> None:
    """Render one page onto an existing canvas."""
    engine = DrawingEngine(canvas, spec.height)

    # Render decorations (drawn on the full page, not just safe area)
    if decorations:
        from promptpage.engine.registry import get_primitive
        from promptpage.specs.validation import clamp_params

        full_page = spec.safe_area  # decorations still clip to safe area
        for deco in decorations:
            deco_type = deco.get("type")
            if not deco_type:
                continue
            params = {k: v for k, v in deco.items() if k != "type"}
            params = clamp_params(deco_type, params)
            fn = get_primitive(deco_type)
            with engine.clipped(full_page):
                fn(engine, full_page, **params)

    # Compute content area — inset from bottom if page number is enabled
    content_area = None
    if page_number_config and page_number_config.get("enabled"):
        pn_font_size = page_number_config.get("font_size", 7)
        pn_reserve_mm = pn_font_size * PT_TO_MM + 4  # font height + gap
        sa = spec.safe_area
        content_area = sa.inset(0, 0, pn_reserve_mm, 0)

    # Render zones
    compose(engine, spec, zones_config, page_num=page_num, total_pages=total_pages,
            area_override=content_area)

    # Render page number if configured
    if page_number_config and page_number_config.get("enabled"):
        from promptpage.engine.registry import get_primitive

        fn = get_primitive("page_number")
        pn_params = {
            "font_size": page_number_config.get("font_size", 7),
            "color": page_number_config.get("color", "#999999"),
            "align": page_number_config.get("align", "center"),
            "format": page_number_config.get("format", "{n}"),
            "font": page_number_config.get("font", "Helvetica"),
            "_page_num": page_num,
            "_total_pages": total_pages,
        }
        with engine.clipped(spec.safe_area):
            fn(engine, spec.safe_area, **pn_params)


def render_layout(
    config: LayoutConfig,
    output: Path,
    *,
    pages: int = 1,
    bleed_mm: float = 0,
    crop_marks: bool = False,
    registration_marks: bool = False,
) -> None:
    """Render a layout config to a PDF file.

    If bleed_mm > 0, the page size is expanded by bleed on all sides
    and crop marks / registration marks are drawn outside the trim area.
    """
    spec = resolve_page_spec(config)

    if bleed_mm > 0:
        from promptpage.output.print_production import (
            bleed_page_size,
            draw_crop_marks,
            draw_registration_marks,
        )

        page_size = bleed_page_size(spec, bleed_mm)
    else:
        page_size = (spec.width_pt, spec.height_pt)

    c = Canvas(str(output), pagesize=page_size)

    pn_config = None
    if config.global_config and config.global_config.page_number:
        pn_config = config.global_config.page_number.model_dump()

    for i in range(pages):
        if i > 0:
            c.showPage()

        # If bleed, translate canvas so page content starts at (bleed, bleed)
        if bleed_mm > 0:
            from promptpage.specs.page_spec import MM_TO_PT

            c.saveState()
            c.translate(bleed_mm * MM_TO_PT, bleed_mm * MM_TO_PT)

        render_page(
            c, spec, config.zones,
            decorations=config.decorations,
            page_num=i + 1,
            total_pages=pages,
            page_number_config=pn_config,
        )

        if bleed_mm > 0:
            c.restoreState()

            # Draw crop marks and registration marks outside the content area
            if crop_marks:
                draw_crop_marks(c, spec, bleed_mm=bleed_mm)
            if registration_marks:
                draw_registration_marks(c, spec, bleed_mm=bleed_mm)

    # Finalize the last page (showPage ensures the page is committed even
    # if nothing was drawn, e.g. a blank layout)
    c.showPage()
    c.save()
