"""Structural drawing primitives: separators, borders, stripes, fills."""

from promptpage.engine.drawing import DrawingEngine
from promptpage.engine.registry import primitive
from promptpage.specs.page_spec import Rect


@primitive("separator")
def separator(
    engine: DrawingEngine,
    rect: Rect,
    *,
    side: str = "bottom",
    weight: float = 0.5,
    color: str = "#999999",
    style: str = "solid",
    inset_mm: float = 0,
) -> None:
    """Line along a zone edge."""
    engine.set_stroke_color(color)
    engine.set_line_width_pt(weight)
    if style == "dashed":
        engine.set_dash([4, 2])

    x1 = rect.x + inset_mm
    x2 = rect.right - inset_mm
    y1 = rect.y + inset_mm
    y2 = rect.bottom - inset_mm

    if side == "bottom":
        engine.line(x1, rect.bottom, x2, rect.bottom)
    elif side == "top":
        engine.line(x1, rect.y, x2, rect.y)
    elif side == "left":
        engine.line(rect.x, y1, rect.x, y2)
    elif side == "right":
        engine.line(rect.right, y1, rect.right, y2)

    if style == "dashed":
        engine.clear_dash()


@primitive("border")
def border(
    engine: DrawingEngine,
    rect: Rect,
    *,
    color: str = "#999999",
    weight: float = 0.5,
    radius_mm: float = 0,
    style: str = "solid",
) -> None:
    """Full border around a zone."""
    engine.set_stroke_color(color)
    engine.set_line_width_pt(weight)
    if style == "dashed":
        engine.set_dash([4, 2])

    if radius_mm > 0:
        engine.rounded_rect(rect, radius_mm, stroke=1, fill=0)
    else:
        engine.rect(rect, stroke=1, fill=0)

    if style == "dashed":
        engine.clear_dash()


@primitive("accent_stripe")
def accent_stripe(
    engine: DrawingEngine,
    rect: Rect,
    *,
    side: str = "left",
    width_mm: float = 2.0,
    color: str = "#3B6B8A",
) -> None:
    """Decorative color stripe along a zone edge."""
    engine.set_fill_color(color)

    if side == "left":
        stripe = Rect(rect.x, rect.y, width_mm, rect.height)
    elif side == "right":
        stripe = Rect(rect.right - width_mm, rect.y, width_mm, rect.height)
    elif side == "top":
        stripe = Rect(rect.x, rect.y, rect.width, width_mm)
    elif side == "bottom":
        stripe = Rect(rect.x, rect.bottom - width_mm, rect.width, width_mm)
    else:
        return

    engine.rect(stripe, stroke=0, fill=1)


@primitive("columns")
def columns(
    engine: DrawingEngine,
    rect: Rect,
    *,
    count: int = 2,
    gutter_mm: float = 5.0,
    separator_color: str | None = None,
    separator_weight: float = 0.3,
) -> None:
    """Subdivide zone into equal text columns with optional separator lines."""
    if count < 2:
        return

    total_gutter = gutter_mm * (count - 1)
    col_width = (rect.width - total_gutter) / count

    if separator_color:
        engine.set_stroke_color(separator_color)
        engine.set_line_width_pt(separator_weight)

        for i in range(1, count):
            x = rect.x + i * col_width + (i - 0.5) * gutter_mm
            engine.line(x, rect.y, x, rect.bottom)


@primitive("margin_line")
def margin_line(
    engine: DrawingEngine,
    rect: Rect,
    *,
    offset_mm: float = 20.0,
    axis: str = "x",
    color: str = "#FFCCCC",
    style: str = "solid",
    weight: float = 0.4,
) -> None:
    """Vertical or horizontal margin rule line."""
    engine.set_stroke_color(color)
    engine.set_line_width_pt(weight)
    if style == "dashed":
        engine.set_dash([4, 2])

    if axis == "x":
        x = rect.x + offset_mm
        engine.line(x, rect.y, x, rect.bottom)
    else:
        y = rect.y + offset_mm
        engine.line(rect.x, y, rect.right, y)

    if style == "dashed":
        engine.clear_dash()


@primitive("fill")
def fill(
    engine: DrawingEngine,
    rect: Rect,
    *,
    color: str = "#F5F5F5",
    opacity: float = 1.0,
) -> None:
    """Background fill for a zone."""
    canvas = engine._canvas
    canvas.saveState()
    if opacity < 1.0:
        canvas.setFillAlpha(opacity)
    engine.set_fill_color(color)
    engine.rect(rect, stroke=0, fill=1)
    canvas.restoreState()
