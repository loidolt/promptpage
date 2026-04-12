"""Interactive primitives: checkboxes, numbering, icons."""

from promptpage.engine.drawing import DrawingEngine
from promptpage.engine.registry import primitive
from promptpage.specs.page_spec import Rect


@primitive("checkbox_column")
def checkbox_column(
    engine: DrawingEngine,
    rect: Rect,
    *,
    spacing_mm: float = 7.0,
    size_mm: float = 3.0,
    color: str = "#AAAAAA",
    shape: str = "square",
    count: int | None = None,
) -> None:
    """Vertical column of checkboxes along the left edge of the zone.

    Checkboxes are positioned so their bottom edge sits just above
    each ruled-line position (rect.y + n*spacing_mm), matching the
    convention that ruled lines are writing baselines.
    """
    engine.set_stroke_color(color)
    engine.set_line_width_pt(0.5)

    x = rect.x + size_mm / 2 + 1  # 1mm padding from left
    y = rect.y + spacing_mm
    drawn = 0

    while y + size_mm <= rect.bottom:
        if count is not None and drawn >= count:
            break

        # Offset center upward so the bottom edge sits just above the ruled line
        center_y = y - size_mm / 2 - 0.5

        if shape == "circle":
            engine.circle(x, center_y, size_mm / 2, fill=0, stroke=1)
        else:  # square
            box = Rect(x - size_mm / 2, center_y - size_mm / 2, size_mm, size_mm)
            engine.rect(box, stroke=1, fill=0)

        y += spacing_mm
        drawn += 1


@primitive("numbering_column")
def numbering_column(
    engine: DrawingEngine,
    rect: Rect,
    *,
    spacing_mm: float = 7.0,
    start: int = 1,
    font_size: float = 6,
    color: str = "#BBBBBB",
    font: str = "Helvetica",
) -> None:
    """Numbered row labels along the left edge of the zone.

    Numbers are positioned with their text baseline sitting ON each
    ruled-line position, so they appear like handwritten numbers
    sitting on the writing line.
    """
    engine.set_fill_color(color)
    engine.set_font(font, font_size)

    y = rect.y + spacing_mm
    num = start

    while y <= rect.bottom:
        # Text baseline at the ruled-line position — numbers sit on the line
        engine.draw_right_string(rect.x + 6, y, str(num))
        y += spacing_mm
        num += 1
