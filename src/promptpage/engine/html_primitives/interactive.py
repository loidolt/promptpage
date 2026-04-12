"""Interactive HTML primitives: checkboxes, numbering."""

from promptpage.engine.html_engine import escape
from promptpage.engine.html_registry import html_primitive
from promptpage.specs.page_spec import Rect


@html_primitive("checkbox_column")
def checkbox_column(
    rect: Rect,
    *,
    spacing_mm: float = 7.0,
    size_mm: float = 3.0,
    color: str = "#AAAAAA",
    shape: str = "square",
    count: int | None = None,
) -> str:
    """Vertical column of checkboxes along the left edge of the zone.

    Checkboxes sit above each ruled-line position with proper vertical spacing.
    """
    radius = "border-radius:50%;" if shape == "circle" else ""
    items: list[str] = []

    y = spacing_mm
    drawn = 0
    while y + size_mm <= rect.height:
        if count is not None and drawn >= count:
            break

        # Position checkbox so bottom edge sits just above the ruled line
        top = y - size_mm - 0.5
        items.append(
            f'<div style="position:absolute; left:1mm; top:{top:.2f}mm; '
            f'width:{size_mm}mm; height:{size_mm}mm; '
            f'border:0.5pt solid {color}; {radius}"></div>'
        )
        y += spacing_mm
        drawn += 1

    return "\n".join(items)


@html_primitive("numbering_column")
def numbering_column(
    rect: Rect,
    *,
    spacing_mm: float = 7.0,
    start: int = 1,
    font_size: float = 6,
    color: str = "#BBBBBB",
    font: str = "Helvetica",
) -> str:
    """Numbered row labels along the left edge of the zone.

    Numbers are positioned with baseline on the ruled line.
    """
    items: list[str] = []
    font_height_mm = font_size / 2.835

    y = spacing_mm
    num = start
    while y <= rect.height:
        # Position number so its baseline sits on the ruled line
        # The div top = line_y - font_height (text sits above the line)
        top = y - font_height_mm
        items.append(
            f'<div style="position:absolute; top:{top:.2f}mm; left:0; width:6mm; '
            f'text-align:right; font-size:{font_size}pt; color:{color}; '
            f'font-family:{font}, Arial, sans-serif; line-height:1;">'
            f'{num}</div>'
        )
        y += spacing_mm
        num += 1

    return "\n".join(items)
