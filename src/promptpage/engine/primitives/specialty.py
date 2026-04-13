"""Specialty primitives: music staff, calligraphy, time slots, habit rows, etc."""

from promptpage.engine.drawing import DrawingEngine
from promptpage.engine.registry import primitive
from promptpage.specs.page_spec import PT_TO_MM, Rect


@primitive("music_staff")
def music_staff(
    engine: DrawingEngine,
    rect: Rect,
    *,
    staff_spacing_mm: float = 2.0,
    color: str = "#CCCCCC",
    weight: float = 0.3,
    staves_per_zone: int | None = None,
    gap_mm: float = 10.0,
) -> None:
    """Standard 5-line music staves."""
    engine.set_stroke_color(color)
    engine.set_line_width_pt(weight)

    staff_height = staff_spacing_mm * 4  # 5 lines = 4 gaps
    total_per_staff = staff_height + gap_mm

    y = rect.y + gap_mm / 2
    drawn = 0

    while y + staff_height <= rect.bottom:
        if staves_per_zone is not None and drawn >= staves_per_zone:
            break
        # Draw 5 lines
        for line_idx in range(5):
            ly = y + line_idx * staff_spacing_mm
            engine.line(rect.x, ly, rect.right, ly)
        y += total_per_staff
        drawn += 1


@primitive("calligraphy_lines")
def calligraphy_lines(
    engine: DrawingEngine,
    rect: Rect,
    *,
    x_height_mm: float = 5.0,
    ascender_mm: float = 3.0,
    descender_mm: float = 3.0,
    color: str = "#CCCCCC",
    baseline_color: str | None = None,
    weight: float = 0.3,
    gap_mm: float = 5.0,
) -> None:
    """Lettering guide lines with baseline, waist, cap, ascender, descender."""
    total_height = ascender_mm + x_height_mm + descender_mm
    block_height = total_height + gap_mm

    y = rect.y + gap_mm / 2

    while y + total_height <= rect.bottom:
        # Ascender line (top)
        engine.set_stroke_color(color)
        engine.set_line_width_pt(weight)
        engine.set_dash([2, 2])
        engine.line(rect.x, y, rect.right, y)

        # Waistline / x-height top
        waist_y = y + ascender_mm
        engine.clear_dash()
        engine.line(rect.x, waist_y, rect.right, waist_y)

        # Baseline
        baseline_y = waist_y + x_height_mm
        engine.set_stroke_color(baseline_color or color)
        engine.set_line_width_pt(weight * 1.5)
        engine.line(rect.x, baseline_y, rect.right, baseline_y)

        # Descender line
        desc_y = baseline_y + descender_mm
        engine.set_stroke_color(color)
        engine.set_line_width_pt(weight)
        engine.set_dash([2, 2])
        engine.line(rect.x, desc_y, rect.right, desc_y)
        engine.clear_dash()

        y += block_height


@primitive("time_slots")
def time_slots(
    engine: DrawingEngine,
    rect: Rect,
    *,
    start_hour: int = 6,
    end_hour: int = 22,
    interval_min: int = 60,
    color: str = "#CCCCCC",
    label_color: str = "#999999",
    label_format: str = "{h}",
    font_size: float = 6,
    font: str = "Helvetica",
    weight: float = 0.3,
    half_hour_style: str = "dashed",
) -> None:
    """Vertical time axis with labeled hour markers."""
    total_minutes = (end_hour - start_hour) * 60
    if total_minutes <= 0:
        return

    slots = total_minutes // interval_min
    slot_height = (rect.height - 4) / max(slots, 1)  # 4mm padding

    label_width = 10  # mm reserved for time labels

    engine.set_font(font, font_size)

    y = rect.y + 2  # 2mm top padding
    current_min = start_hour * 60

    for i in range(slots + 1):
        hour = current_min // 60
        minute = current_min % 60

        # Draw label
        if minute == 0:
            label = label_format.replace("{h}", str(hour)).replace(
                "{hh}", f"{hour:02d}"
            ).replace("{H}", f"{hour % 12 or 12}").replace(
                "{ampm}", "am" if hour < 12 else "pm"
            )
            engine.set_fill_color(label_color)
            engine.draw_string(rect.x, y + font_size * PT_TO_MM * 0.3, label)

        # Draw line
        if i < slots:
            engine.set_stroke_color(color)
            if minute == 0:
                engine.set_line_width_pt(weight)
                engine.clear_dash()
            else:
                engine.set_line_width_pt(weight * 0.7)
                if half_hour_style == "dashed":
                    engine.set_dash([2, 2])
                else:
                    engine.clear_dash()
            engine.line(rect.x + label_width, y, rect.right, y)
            engine.clear_dash()

        y += slot_height
        current_min += interval_min


@primitive("day_number_headers")
def day_number_headers(
    engine: DrawingEngine,
    rect: Rect,
    *,
    days: int = 31,
    cell_size_mm: float = 4.0,
    spacing_mm: float = 0.8,
    label_width_mm: float = 25.0,
    color: str = "#999999",
    font_size: float = 5,
    font: str = "Helvetica",
) -> None:
    """Draw day-of-month numbers (1-31) aligned with habit_row cells."""
    engine.set_fill_color(color)
    engine.set_font(font, font_size)

    cell_start_x = rect.x + label_width_mm + 2
    font_height_mm = font_size * PT_TO_MM
    text_y = rect.y + rect.height / 2 + font_height_mm * 0.3

    for i in range(days):
        cx = cell_start_x + i * (cell_size_mm + spacing_mm)
        if cx + cell_size_mm > rect.right:
            break
        center_x = cx + cell_size_mm / 2
        engine.draw_centred_string(center_x, text_y, str(i + 1))


@primitive("habit_row")
def habit_row(
    engine: DrawingEngine,
    rect: Rect,
    *,
    label: str = "",
    cells: int = 7,
    cell_shape: str = "square",
    cell_size_mm: float = 5.0,
    color: str = "#CCCCCC",
    label_color: str = "#666666",
    font_size: float = 7,
    font: str = "Helvetica",
    spacing_mm: float = 1.0,
    label_width_mm: float | None = None,
    label_underline: bool = False,
) -> None:
    """Row of checkable cells with label (for habit trackers)."""
    engine.set_stroke_color(color)
    engine.set_line_width_pt(0.5)

    # Draw label
    if label_width_mm is not None:
        label_width = label_width_mm
    elif label:
        label_width = max(len(label) * font_size * 0.5 * PT_TO_MM, 20)
    else:
        label_width = 0

    if label:
        engine.set_fill_color(label_color)
        engine.set_font(font, font_size)
        label_y = rect.y + rect.height / 2 + font_size * PT_TO_MM * 0.3
        engine.draw_string(rect.x + 1, label_y, label)
    elif label_underline and label_width > 0:
        # Draw a writing line in the label area for handwriting
        engine.set_stroke_color(color)
        engine.set_line_width_pt(0.3)
        line_y = rect.y + rect.height / 2 + 1
        engine.line(rect.x + 1, line_y, rect.x + label_width, line_y)

    # Draw cells
    cell_start_x = rect.x + label_width + 2
    cell_y = rect.y + (rect.height - cell_size_mm) / 2

    for i in range(cells):
        cx = cell_start_x + i * (cell_size_mm + spacing_mm)
        if cx + cell_size_mm > rect.right:
            break

        if cell_shape == "circle":
            center_x = cx + cell_size_mm / 2
            center_y = cell_y + cell_size_mm / 2
            engine.circle(center_x, center_y, cell_size_mm / 2, fill=0, stroke=1)
        else:  # square
            cell_rect = Rect(cx, cell_y, cell_size_mm, cell_size_mm)
            engine.rect(cell_rect, stroke=1, fill=0)


@primitive("rating_scale")
def rating_scale(
    engine: DrawingEngine,
    rect: Rect,
    *,
    min_val: int = 1,
    max_val: int = 5,
    shape: str = "circle",
    size_mm: float = 5.0,
    color: str = "#CCCCCC",
    label_left: str = "",
    label_right: str = "",
    label_color: str = "#999999",
    font_size: float = 6,
    font: str = "Helvetica",
    spacing_mm: float = 2.0,
) -> None:
    """Row of ratable shapes (for mood trackers, reviews, etc.)."""
    engine.set_stroke_color(color)
    engine.set_line_width_pt(0.5)

    count = max_val - min_val + 1
    total_width = count * size_mm + (count - 1) * spacing_mm
    start_x = rect.x + (rect.width - total_width) / 2
    cy = rect.y + rect.height / 2

    # Left label
    if label_left:
        engine.set_fill_color(label_color)
        engine.set_font(font, font_size)
        engine.draw_right_string(
            start_x - 3, cy + font_size * PT_TO_MM * 0.3, label_left
        )

    # Draw shapes
    for i in range(count):
        cx = start_x + i * (size_mm + spacing_mm) + size_mm / 2

        if shape == "circle":
            engine.circle(cx, cy, size_mm / 2, fill=0, stroke=1)
        elif shape == "star":
            # Simplified: draw a circle with number inside
            engine.circle(cx, cy, size_mm / 2, fill=0, stroke=1)
            engine.set_fill_color(color)
            engine.set_font(font, font_size - 1)
            engine.draw_centred_string(cx, cy + font_size * PT_TO_MM * 0.3,
                                       str(min_val + i))
        else:  # square
            box = Rect(cx - size_mm / 2, cy - size_mm / 2, size_mm, size_mm)
            engine.rect(box, stroke=1, fill=0)

    # Right label
    if label_right:
        engine.set_fill_color(label_color)
        engine.set_font(font, font_size)
        last_x = start_x + (count - 1) * (size_mm + spacing_mm) + size_mm
        engine.draw_string(last_x + 3, cy + font_size * PT_TO_MM * 0.3, label_right)


@primitive("progress_bar")
def progress_bar(
    engine: DrawingEngine,
    rect: Rect,
    *,
    segments: int = 10,
    color: str = "#CCCCCC",
    empty_color: str = "#F0F0F0",
    height_mm: float = 5.0,
    spacing_mm: float = 1.0,
) -> None:
    """Segmented progress/completion bar."""
    bar_y = rect.y + (rect.height - height_mm) / 2
    total_spacing = spacing_mm * (segments - 1)
    seg_width = (rect.width - total_spacing) / segments

    for i in range(segments):
        sx = rect.x + i * (seg_width + spacing_mm)
        seg_rect = Rect(sx, bar_y, seg_width, height_mm)

        # Draw empty segment
        engine.set_fill_color(empty_color)
        engine.rect(seg_rect, stroke=0, fill=1)
        engine.set_stroke_color(color)
        engine.set_line_width_pt(0.3)
        engine.rect(seg_rect, stroke=1, fill=0)
