"""Content drawing primitives: labels, page numbers, fields."""

from promptpage.engine.drawing import DrawingEngine
from promptpage.engine.registry import primitive
from promptpage.specs.page_spec import PT_TO_MM, Rect


@primitive("label")
def label(
    engine: DrawingEngine,
    rect: Rect,
    *,
    text: str = "",
    font_size: float = 9,
    font: str = "Helvetica",
    color: str = "#333333",
    align: str = "left",
    position: str = "top_left",
    padding_mm: list[float] | None = None,
) -> None:
    """Static text label within a zone."""
    if not text:
        return

    pad = padding_mm or [0, 0, 0, 0]
    # Normalize to [top, right, bottom, left]
    if len(pad) == 1:
        pad = pad * 4
    elif len(pad) == 2:
        pad = [pad[0], pad[1], pad[0], pad[1]]
    elif len(pad) == 3:
        pad = [pad[0], pad[1], pad[2], pad[1]]

    engine.set_fill_color(color)
    engine.set_font(font, font_size)

    # Compute text position based on position keyword
    # Font size is in pt, convert to mm for positioning offset
    font_height_mm = font_size * PT_TO_MM

    if "top" in position:
        y = rect.y + pad[0] + font_height_mm
    elif "bottom" in position:
        y = rect.bottom - pad[2]
    else:  # center
        y = rect.y + rect.height / 2 + font_height_mm / 2

    if "left" in position or (align == "left" and "right" not in position):
        x = rect.x + pad[3]
        engine.draw_string(x, y, text)
    elif "right" in position or align == "right":
        x = rect.right - pad[1]
        engine.draw_right_string(x, y, text)
    else:  # center
        x = rect.x + rect.width / 2
        engine.draw_centred_string(x, y, text)


@primitive("page_number")
def page_number(
    engine: DrawingEngine,
    rect: Rect,
    *,
    font_size: float = 7,
    color: str = "#999999",
    align: str = "center",
    format: str = "{n}",
    font: str = "Helvetica",
    _page_num: int = 1,
    _total_pages: int = 1,
) -> None:
    """Page number rendered at the bottom of the zone."""
    text = format.replace("{n}", str(_page_num)).replace("{total}", str(_total_pages))

    engine.set_fill_color(color)
    engine.set_font(font, font_size)

    y = rect.bottom - 2  # 2mm from bottom

    if align == "center":
        engine.draw_centred_string(rect.x + rect.width / 2, y, text)
    elif align == "right":
        engine.draw_right_string(rect.right, y, text)
    else:
        engine.draw_string(rect.x, y, text)


@primitive("date_field")
def date_field(
    engine: DrawingEngine,
    rect: Rect,
    *,
    format: str = "Date: ____________",
    font_size: float = 8,
    color: str = "#666666",
    position: str = "top_right",
    font: str = "Helvetica",
    underline: bool = False,
) -> None:
    """Date placeholder with optional underline."""
    engine.set_fill_color(color)
    engine.set_font(font, font_size)

    font_height_mm = font_size * PT_TO_MM

    if "top" in position:
        y = rect.y + font_height_mm + 2
    else:
        y = rect.bottom - 2

    if "right" in position:
        engine.draw_right_string(rect.right - 2, y, format)
    elif "left" in position:
        engine.draw_string(rect.x + 2, y, format)
    else:
        engine.draw_centred_string(rect.x + rect.width / 2, y, format)


@primitive("text_field")
def text_field(
    engine: DrawingEngine,
    rect: Rect,
    *,
    label: str = "",
    width_mm: float = 50,
    underline_color: str = "#CCCCCC",
    position: str = "top_left",
    font_size: float = 8,
    font: str = "Helvetica",
    color: str = "#666666",
) -> None:
    """Labeled blank field (e.g., 'Name: ____')."""
    engine.set_fill_color(color)
    engine.set_font(font, font_size)

    font_height_mm = font_size * PT_TO_MM

    if "top" in position:
        y = rect.y + font_height_mm + 2
    elif "bottom" in position:
        y = rect.bottom - 2
    else:
        y = rect.y + rect.height / 2

    if "left" in position:
        x = rect.x + 2
    elif "right" in position:
        x = rect.right - width_mm - 2
    else:
        x = rect.x + (rect.width - width_mm) / 2

    if label:
        engine.draw_string(x, y, label)
        # Draw underline after label text
        label_width_mm = len(label) * font_size * 0.5 * PT_TO_MM  # rough estimate
        line_start = x + label_width_mm + 1
    else:
        line_start = x

    line_end = min(x + width_mm, rect.right - 2)
    engine.set_stroke_color(underline_color)
    engine.set_line_width_pt(0.5)
    engine.line(line_start, y + 1, line_end, y + 1)
