"""HTML/CSS rendering engine — builds self-contained printable HTML pages."""

from __future__ import annotations

import html as html_lib
from typing import Any

from promptpage.specs.page_spec import PageSpec, Rect


def escape(text: str) -> str:
    """HTML-escape text content."""
    return html_lib.escape(text)


def build_document(
    pages_html: list[str],
    spec: PageSpec,
    *,
    extra_css: str = "",
) -> str:
    """Wrap page HTML fragments in a full self-contained HTML document.

    Uses @page CSS for accurate print dimensions (mm units),
    absolute positioning for zones, and overflow:hidden for clipping.
    """
    w = spec.width
    h = spec.height

    css = f"""
* {{ margin: 0; padding: 0; box-sizing: border-box; }}
@page {{ size: {w}mm {h}mm; margin: 0; }}
@media print {{
  body {{ margin: 0; }}
  .page {{ page-break-after: always; }}
  .page:last-child {{ page-break-after: auto; }}
}}
body {{
  margin: 0;
  padding: 0;
  background: #f0f0f0;
  font-family: Helvetica, Arial, sans-serif;
}}
.page {{
  width: {w}mm;
  height: {h}mm;
  position: relative;
  overflow: hidden;
  background: white;
  margin: 10px auto;
  box-shadow: 0 1px 4px rgba(0,0,0,0.15);
}}
@media print {{
  .page {{
    margin: 0;
    box-shadow: none;
  }}
}}
.zone {{
  position: absolute;
  overflow: hidden;
}}
{extra_css}
"""

    pages_joined = "\n".join(pages_html)

    return f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>PromptPage Template</title>
<style>
{css}
</style>
</head>
<body>
{pages_joined}
</body>
</html>"""


def zone_div(rect: Rect, content: str, class_name: str = "zone") -> str:
    """Create an absolutely positioned zone div from a Rect."""
    return (
        f'<div class="{class_name}" style="'
        f"left:{rect.x:.2f}mm; top:{rect.y:.2f}mm; "
        f"width:{rect.width:.2f}mm; height:{rect.height:.2f}mm;"
        f'">\n{content}\n</div>'
    )


def build_page(
    spec: PageSpec,
    zone_fragments: list[tuple[Rect, str]],
    *,
    decoration_fragments: list[tuple[Rect, str]] | None = None,
    page_number_html: str = "",
) -> str:
    """Build a single page div with all its zone content.

    zone_fragments: list of (rect, html_content) from composed zones
    decoration_fragments: optional page-level decorations
    page_number_html: optional page number element
    """
    parts = ['<div class="page">']

    # Decorations first (rendered on full safe area)
    if decoration_fragments:
        for rect, html_content in decoration_fragments:
            parts.append(zone_div(rect, html_content))

    # Content zones
    for rect, html_content in zone_fragments:
        parts.append(zone_div(rect, html_content))

    # Page number (at bottom of safe area)
    if page_number_html:
        parts.append(page_number_html)

    parts.append("</div>")
    return "\n".join(parts)


def render_page_number(
    spec: PageSpec,
    config: dict[str, Any],
    page_num: int,
    total_pages: int,
) -> str:
    """Render a page number element positioned at the bottom of the safe area."""
    if not config or not config.get("enabled"):
        return ""

    fmt = config.get("format", "{n}")
    text = fmt.replace("{n}", str(page_num)).replace("{total}", str(total_pages))
    font_size = config.get("font_size", 7)
    color = config.get("color", "#999999")
    align = config.get("align", "center")
    font = config.get("font", "Helvetica")

    sa = spec.safe_area
    # Position at bottom of safe area
    pn_height = font_size / 2.835 + 2  # approx mm
    pn_rect = Rect(sa.x, sa.bottom - pn_height, sa.width, pn_height)

    text_align = {"left": "left", "center": "center", "right": "right"}.get(align, "center")
    justify = {"left": "flex-start", "center": "center", "right": "flex-end"}.get(align, "center")

    inner = (
        f'<div style="width:100%; height:100%; display:flex; align-items:flex-end; '
        f'justify-content:{justify}; font-size:{font_size}pt; color:{color}; '
        f'font-family:{font}, Arial, sans-serif;">'
        f'<span>{escape(text)}</span></div>'
    )
    return zone_div(pn_rect, inner)
