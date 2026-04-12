"""Grid and line drawing primitives."""

from promptpage.engine.drawing import DrawingEngine
from promptpage.engine.registry import primitive
from promptpage.specs.page_spec import Rect


@primitive("ruled_lines")
def ruled_lines(
    engine: DrawingEngine,
    rect: Rect,
    *,
    spacing_mm: float = 7.0,
    color: str = "#CCCCCC",
    weight: float = 0.3,
    style: str = "solid",
) -> None:
    """Horizontal ruled lines filling the zone."""
    engine.set_stroke_color(color)
    engine.set_line_width_pt(weight)
    if style == "dashed":
        engine.set_dash([4, 2])

    y = rect.y + spacing_mm
    while y <= rect.bottom:
        engine.line(rect.x, y, rect.right, y)
        y += spacing_mm

    if style == "dashed":
        engine.clear_dash()


@primitive("dot_grid")
def dot_grid(
    engine: DrawingEngine,
    rect: Rect,
    *,
    spacing_mm: float = 5.0,
    dot_radius: float = 0.3,
    color: str = "#BBBBBB",
) -> None:
    """Dot grid pattern filling the zone."""
    engine.set_fill_color(color)
    x = rect.x + spacing_mm
    while x <= rect.right:
        y = rect.y + spacing_mm
        while y <= rect.bottom:
            engine.circle(x, y, dot_radius)
            y += spacing_mm
        x += spacing_mm


@primitive("graph_grid")
def graph_grid(
    engine: DrawingEngine,
    rect: Rect,
    *,
    spacing_mm: float = 5.0,
    color: str = "#CCCCCC",
    weight: float = 0.2,
    major_every: int | None = None,
    major_color: str | None = None,
    major_weight: float = 0.5,
) -> None:
    """Square grid with optional major lines."""
    engine.set_stroke_color(color)
    engine.set_line_width_pt(weight)

    # Minor vertical lines
    i = 0
    x = rect.x
    while x <= rect.right:
        is_major = major_every and i > 0 and i % major_every == 0
        if not is_major:
            engine.line(x, rect.y, x, rect.bottom)
        x += spacing_mm
        i += 1

    # Minor horizontal lines
    i = 0
    y = rect.y
    while y <= rect.bottom:
        is_major = major_every and i > 0 and i % major_every == 0
        if not is_major:
            engine.line(rect.x, y, rect.right, y)
        y += spacing_mm
        i += 1

    # Major lines on top
    if major_every:
        engine.set_stroke_color(major_color or color)
        engine.set_line_width_pt(major_weight)

        i = 0
        x = rect.x
        while x <= rect.right:
            if i > 0 and i % major_every == 0:
                engine.line(x, rect.y, x, rect.bottom)
            x += spacing_mm
            i += 1

        i = 0
        y = rect.y
        while y <= rect.bottom:
            if i > 0 and i % major_every == 0:
                engine.line(rect.x, y, rect.right, y)
            y += spacing_mm
            i += 1


@primitive("isometric_grid")
def isometric_grid(
    engine: DrawingEngine,
    rect: Rect,
    *,
    spacing_mm: float = 5.0,
    color: str = "#CCCCCC",
    weight: float = 0.2,
) -> None:
    """Triangular/isometric grid pattern."""
    import math

    engine.set_stroke_color(color)
    engine.set_line_width_pt(weight)

    # Isometric grid uses 60-degree angles
    # Vertical spacing between horizontal rows of dots
    row_height = spacing_mm * math.sin(math.radians(60))

    # Draw lines at 60 degrees (top-left to bottom-right)
    y_start = rect.y
    while y_start <= rect.bottom + rect.width:
        x1 = rect.x
        y1 = y_start
        x2 = rect.x + (rect.bottom - y_start) / math.tan(math.radians(60))
        y2 = rect.bottom
        if y1 < rect.y:
            x1 = rect.x + (rect.y - y_start) / math.tan(math.radians(60))
            y1 = rect.y
        engine.line(x1, y1, min(x2, rect.right), min(y2, rect.bottom))
        y_start += row_height

    # Draw lines at 120 degrees (top-right to bottom-left)
    y_start = rect.y
    while y_start <= rect.bottom + rect.width:
        x1 = rect.right
        y1 = y_start
        x2 = rect.right - (rect.bottom - y_start) / math.tan(math.radians(60))
        y2 = rect.bottom
        if y1 < rect.y:
            x1 = rect.right - (rect.y - y_start) / math.tan(math.radians(60))
            y1 = rect.y
        engine.line(x1, y1, max(x2, rect.x), min(y2, rect.bottom))
        y_start += row_height

    # Horizontal lines
    y = rect.y
    while y <= rect.bottom:
        engine.line(rect.x, y, rect.right, y)
        y += row_height


@primitive("hex_grid")
def hex_grid(
    engine: DrawingEngine,
    rect: Rect,
    *,
    spacing_mm: float = 8.0,
    color: str = "#CCCCCC",
    weight: float = 0.2,
) -> None:
    """Hexagonal grid pattern (flat-topped hexagons)."""
    import math

    engine.set_stroke_color(color)
    engine.set_line_width_pt(weight)

    # Flat-topped hex geometry
    size = spacing_mm / 2  # distance from center to vertex
    hex_w = size * 2  # full width of one hex
    hex_h = size * math.sqrt(3)  # full height

    col_step = hex_w * 0.75  # horizontal distance between hex centers
    row_step = hex_h  # vertical distance between hex centers

    col = 0
    cx = rect.x + size
    while cx - size <= rect.right:
        offset_y = (hex_h / 2) if col % 2 == 1 else 0
        cy = rect.y + hex_h / 2 + offset_y

        while cy - hex_h / 2 <= rect.bottom:
            _draw_hex(engine, cx, cy, size)
            cy += row_step

        cx += col_step
        col += 1


def _draw_hex(engine: DrawingEngine, cx: float, cy: float, size: float) -> None:
    """Draw a single flat-topped hexagon centered at (cx, cy)."""
    import math

    points = []
    for i in range(6):
        angle = math.radians(60 * i)
        px = cx + size * math.cos(angle)
        py = cy + size * math.sin(angle)
        points.append((px, py))

    for i in range(6):
        x1, y1 = points[i]
        x2, y2 = points[(i + 1) % 6]
        engine.line(x1, y1, x2, y2)
