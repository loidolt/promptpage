"""Content HTML primitives: labels, page numbers, fields."""

from promptpage.engine.html_engine import escape
from promptpage.engine.html_registry import html_primitive
from promptpage.specs.page_spec import Rect


def _position_css(position: str, padding_mm: list[float] | None = None) -> str:
    """Convert position keyword + padding to CSS positioning."""
    pad = padding_mm or [0, 0, 0, 0]
    if len(pad) == 1:
        pad = pad * 4
    elif len(pad) == 2:
        pad = [pad[0], pad[1], pad[0], pad[1]]
    elif len(pad) == 3:
        pad = [pad[0], pad[1], pad[2], pad[1]]

    parts = ["position:absolute;"]
    transforms = []

    if "top" in position:
        parts.append(f"top:{pad[0]}mm;")
    elif "bottom" in position:
        parts.append(f"bottom:{pad[2]}mm;")
    else:
        parts.append("top:50%;")
        transforms.append("translateY(-50%)")

    if "left" in position:
        parts.append(f"left:{pad[3]}mm;")
    elif "right" in position:
        parts.append(f"right:{pad[1]}mm;")
    else:
        parts.append("left:50%;")
        transforms.append("translateX(-50%)")

    if transforms:
        parts.append(f"transform:{' '.join(transforms)};")

    return " ".join(parts)


@html_primitive("label")
def label(
    rect: Rect,
    *,
    text: str = "",
    font_size: float = 9,
    font: str = "Helvetica",
    color: str = "#333333",
    align: str = "left",
    position: str = "top_left",
    padding_mm: list[float] | None = None,
) -> str:
    """Static text label within a zone."""
    if not text:
        return ""

    pos_css = _position_css(position, padding_mm)
    text_align = align if align in ("left", "center", "right") else "left"

    return (
        f'<div style="{pos_css} font-size:{font_size}pt; color:{color}; '
        f'font-family:{font}, Arial, sans-serif; text-align:{text_align}; '
        f'white-space:nowrap;">{escape(text)}</div>'
    )


@html_primitive("page_number")
def page_number(
    rect: Rect,
    *,
    font_size: float = 7,
    color: str = "#999999",
    align: str = "center",
    format: str = "{n}",
    font: str = "Helvetica",
    _page_num: int = 1,
    _total_pages: int = 1,
) -> str:
    """Page number rendered at the bottom of the zone."""
    text = format.replace("{n}", str(_page_num)).replace("{total}", str(_total_pages))
    text_align = {"left": "left", "center": "center", "right": "right"}.get(align, "center")

    return (
        f'<div style="position:absolute; bottom:1mm; left:0; width:100%; '
        f'text-align:{text_align}; font-size:{font_size}pt; color:{color}; '
        f'font-family:{font}, Arial, sans-serif;">{escape(text)}</div>'
    )


@html_primitive("date_field")
def date_field(
    rect: Rect,
    *,
    format: str = "Date: ____________",
    font_size: float = 8,
    color: str = "#666666",
    position: str = "top_right",
    font: str = "Helvetica",
    underline: bool = False,
) -> str:
    """Date placeholder with optional underline."""
    pos_css = _position_css(position)

    return (
        f'<div style="{pos_css} font-size:{font_size}pt; color:{color}; '
        f'font-family:{font}, Arial, sans-serif; white-space:nowrap;">'
        f'{escape(format)}</div>'
    )


@html_primitive("text_field")
def text_field(
    rect: Rect,
    *,
    label: str = "",
    width_mm: float = 50,
    underline_color: str = "#CCCCCC",
    position: str = "top_left",
    font_size: float = 8,
    font: str = "Helvetica",
    color: str = "#666666",
) -> str:
    """Labeled blank field (e.g., 'Name: ____')."""
    pos_css = _position_css(position)
    label_html = escape(label) if label else ""

    # Label + underline span
    return (
        f'<div style="{pos_css} font-size:{font_size}pt; color:{color}; '
        f'font-family:{font}, Arial, sans-serif; white-space:nowrap; '
        f'display:flex; align-items:baseline; gap:1mm;">'
        f'<span>{label_html}</span>'
        f'<span style="display:inline-block; width:{width_mm}mm; '
        f'border-bottom:0.5pt solid {underline_color};"></span>'
        f'</div>'
    )
