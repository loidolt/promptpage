"""Structural HTML primitives: separators, borders, stripes, fills, columns."""

from promptpage.engine.html_engine import escape
from promptpage.engine.html_registry import html_primitive
from promptpage.specs.page_spec import Rect


@html_primitive("separator")
def separator(
    rect: Rect,
    *,
    side: str = "bottom",
    weight: float = 0.5,
    color: str = "#999999",
    style: str = "solid",
    inset_mm: float = 0,
) -> str:
    """Line along a zone edge."""
    border_style = "dashed" if style == "dashed" else "solid"
    border_css = f"{weight}pt {border_style} {color}"

    if side == "bottom":
        return (
            f'<div style="position:absolute; bottom:0; left:{inset_mm}mm; '
            f'right:{inset_mm}mm; border-bottom:{border_css};"></div>'
        )
    elif side == "top":
        return (
            f'<div style="position:absolute; top:0; left:{inset_mm}mm; '
            f'right:{inset_mm}mm; border-top:{border_css};"></div>'
        )
    elif side == "left":
        return (
            f'<div style="position:absolute; left:0; top:{inset_mm}mm; '
            f'bottom:{inset_mm}mm; border-left:{border_css};"></div>'
        )
    elif side == "right":
        return (
            f'<div style="position:absolute; right:0; top:{inset_mm}mm; '
            f'bottom:{inset_mm}mm; border-right:{border_css};"></div>'
        )
    return ""


@html_primitive("border")
def border(
    rect: Rect,
    *,
    color: str = "#999999",
    weight: float = 0.5,
    radius_mm: float = 0,
    style: str = "solid",
) -> str:
    """Full border around a zone."""
    border_style = "dashed" if style == "dashed" else "solid"
    radius = f"border-radius:{radius_mm}mm;" if radius_mm > 0 else ""
    return (
        f'<div style="position:absolute; inset:0; '
        f'border:{weight}pt {border_style} {color}; {radius}"></div>'
    )


@html_primitive("accent_stripe")
def accent_stripe(
    rect: Rect,
    *,
    side: str = "left",
    width_mm: float = 2.0,
    color: str = "#3B6B8A",
) -> str:
    """Decorative color stripe along a zone edge."""
    if side == "left":
        return (
            f'<div style="position:absolute; left:0; top:0; '
            f'width:{width_mm}mm; height:100%; background:{color};"></div>'
        )
    elif side == "right":
        return (
            f'<div style="position:absolute; right:0; top:0; '
            f'width:{width_mm}mm; height:100%; background:{color};"></div>'
        )
    elif side == "top":
        return (
            f'<div style="position:absolute; left:0; top:0; '
            f'width:100%; height:{width_mm}mm; background:{color};"></div>'
        )
    elif side == "bottom":
        return (
            f'<div style="position:absolute; left:0; bottom:0; '
            f'width:100%; height:{width_mm}mm; background:{color};"></div>'
        )
    return ""


@html_primitive("columns")
def columns(
    rect: Rect,
    *,
    count: int = 2,
    gutter_mm: float = 5.0,
    separator_color: str | None = None,
    separator_weight: float = 0.3,
) -> str:
    """Subdivide zone into equal columns with optional separator lines."""
    if count < 2 or not separator_color:
        return ""

    # Draw vertical separator lines between columns, accounting for gutter
    lines: list[str] = []
    total_gutter = gutter_mm * (count - 1)
    col_width = (rect.width - total_gutter) / count
    for i in range(1, count):
        # Separator sits at the center of each gutter gap
        x_mm = i * col_width + (i - 0.5) * gutter_mm
        lines.append(
            f'<div style="position:absolute; left:{x_mm:.2f}mm; top:0; '
            f'height:100%; border-left:{separator_weight}pt solid {separator_color};"></div>'
        )
    return "\n".join(lines)


@html_primitive("margin_line")
def margin_line(
    rect: Rect,
    *,
    offset_mm: float = 20.0,
    axis: str = "x",
    color: str = "#FFCCCC",
    style: str = "solid",
    weight: float = 0.4,
) -> str:
    """Vertical or horizontal margin rule line."""
    border_style = "dashed" if style == "dashed" else "solid"
    if axis == "x":
        return (
            f'<div style="position:absolute; left:{offset_mm}mm; top:0; '
            f'height:100%; border-left:{weight}pt {border_style} {color};"></div>'
        )
    else:
        return (
            f'<div style="position:absolute; top:{offset_mm}mm; left:0; '
            f'width:100%; border-top:{weight}pt {border_style} {color};"></div>'
        )


@html_primitive("fill")
def fill(
    rect: Rect,
    *,
    color: str = "#F5F5F5",
    opacity: float = 1.0,
) -> str:
    """Background fill for a zone."""
    opacity_css = f"opacity:{opacity};" if opacity < 1.0 else ""
    return (
        f'<div style="position:absolute; inset:0; '
        f'background:{color}; {opacity_css}"></div>'
    )
