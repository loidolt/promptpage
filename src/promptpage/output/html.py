"""HTML rendering — single-page and multi-page output."""

from __future__ import annotations

from pathlib import Path
from typing import Any

from promptpage.config.loader import LayoutConfig, resolve_page_spec
from promptpage.engine.html_engine import (
    build_document,
    build_page,
    render_page_number,
    zone_div,
)
from promptpage.engine.html_registry import get_html_primitive
from promptpage.layout.html_composer import compose_html
from promptpage.specs.page_spec import PageSpec
from promptpage.specs.validation import clamp_params

# Ensure all HTML primitives are registered
import promptpage.engine.html_primitives  # noqa: F401


def render_page_html(
    spec: PageSpec,
    zones_config: dict[str, Any],
    *,
    decorations: list[dict] | None = None,
    page_num: int = 1,
    total_pages: int = 1,
    page_number_config: dict | None = None,
) -> str:
    """Render one page as an HTML fragment (a page div)."""
    # Compute content area — inset from bottom if page number is enabled
    content_area = None
    if page_number_config and page_number_config.get("enabled"):
        pn_font_size = page_number_config.get("font_size", 7)
        pn_reserve_mm = pn_font_size / 2.835 + 4
        content_area = spec.safe_area.inset(0, 0, pn_reserve_mm, 0)

    # Render decorations
    deco_fragments: list[tuple] = []
    if decorations:
        sa = spec.safe_area
        for deco in decorations:
            deco_type = deco.get("type")
            if not deco_type:
                continue
            params = {k: v for k, v in deco.items() if k != "type"}
            params = clamp_params(deco_type, params)
            fn = get_html_primitive(deco_type)
            html_fragment = fn(sa, **params)
            if html_fragment:
                deco_fragments.append((sa, html_fragment))

    # Render zones
    zone_fragments = compose_html(
        spec, zones_config,
        page_num=page_num, total_pages=total_pages,
        area_override=content_area,
    )

    # Render page number
    pn_html = ""
    if page_number_config:
        pn_html = render_page_number(spec, page_number_config, page_num, total_pages)

    return build_page(
        spec, zone_fragments,
        decoration_fragments=deco_fragments,
        page_number_html=pn_html,
    )


def render_layout(
    config: LayoutConfig,
    output: Path,
    *,
    pages: int = 1,
) -> None:
    """Render a layout config to a self-contained HTML file."""
    spec = resolve_page_spec(config)

    pn_config = None
    if config.global_config and config.global_config.page_number:
        pn_config = config.global_config.page_number.model_dump()

    page_htmls: list[str] = []
    for i in range(pages):
        page_html = render_page_html(
            spec, config.zones,
            decorations=config.decorations,
            page_num=i + 1,
            total_pages=pages,
            page_number_config=pn_config,
        )
        page_htmls.append(page_html)

    document = build_document(page_htmls, spec)
    output.write_text(document, encoding="utf-8")


def render_layout_to_string(
    config: LayoutConfig,
    *,
    pages: int = 1,
    **kwargs,
) -> str:
    """Render a layout config and return the HTML string (for PDF conversion)."""
    spec = resolve_page_spec(config)

    pn_config = None
    if config.global_config and config.global_config.page_number:
        pn_config = config.global_config.page_number.model_dump()

    page_htmls: list[str] = []
    for i in range(pages):
        page_html = render_page_html(
            spec, config.zones,
            decorations=config.decorations,
            page_num=i + 1,
            total_pages=pages,
            page_number_config=pn_config,
        )
        page_htmls.append(page_html)

    return build_document(page_htmls, spec)
