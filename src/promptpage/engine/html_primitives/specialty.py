"""Specialty HTML primitives: music staff, calligraphy, time slots, habit rows, etc."""

from promptpage.engine.html_engine import escape
from promptpage.engine.html_registry import html_primitive
from promptpage.specs.page_spec import PT_TO_MM, Rect


@html_primitive("music_staff")
def music_staff(
    rect: Rect,
    *,
    staff_spacing_mm: float = 2.0,
    color: str = "#CCCCCC",
    weight: float = 0.3,
    staves_per_zone: int | None = None,
    gap_mm: float = 10.0,
) -> str:
    """Standard 5-line music staves using inline SVG."""
    staff_height = staff_spacing_mm * 4  # 5 lines = 4 gaps
    total_per_staff = staff_height + gap_mm

    lines: list[str] = []
    y = gap_mm / 2
    drawn = 0

    while y + staff_height <= rect.height:
        if staves_per_zone is not None and drawn >= staves_per_zone:
            break
        for line_idx in range(5):
            ly = y + line_idx * staff_spacing_mm
            lines.append(
                f'<line x1="0" y1="{ly:.2f}mm" x2="{rect.width}mm" y2="{ly:.2f}mm" '
                f'stroke="{color}" stroke-width="{weight}pt"/>'
            )
        y += total_per_staff
        drawn += 1

    return (
        f'<svg style="position:absolute;inset:0;width:100%;height:100%;" '
        f'xmlns="http://www.w3.org/2000/svg">'
        f'{"".join(lines)}</svg>'
    )


@html_primitive("calligraphy_lines")
def calligraphy_lines(
    rect: Rect,
    *,
    x_height_mm: float = 5.0,
    ascender_mm: float = 3.0,
    descender_mm: float = 3.0,
    color: str = "#CCCCCC",
    baseline_color: str | None = None,
    weight: float = 0.3,
    gap_mm: float = 5.0,
) -> str:
    """Lettering guide lines with ascender, waist, baseline, descender."""
    total_height = ascender_mm + x_height_mm + descender_mm
    block_height = total_height + gap_mm
    bl_color = baseline_color or color

    lines: list[str] = []
    y = gap_mm / 2

    while y + total_height <= rect.height:
        # Ascender (dashed)
        lines.append(
            f'<line x1="0" y1="{y:.2f}mm" x2="{rect.width}mm" y2="{y:.2f}mm" '
            f'stroke="{color}" stroke-width="{weight}pt" stroke-dasharray="2,2"/>'
        )
        # Waistline
        waist_y = y + ascender_mm
        lines.append(
            f'<line x1="0" y1="{waist_y:.2f}mm" x2="{rect.width}mm" y2="{waist_y:.2f}mm" '
            f'stroke="{color}" stroke-width="{weight}pt"/>'
        )
        # Baseline (thicker)
        baseline_y = waist_y + x_height_mm
        lines.append(
            f'<line x1="0" y1="{baseline_y:.2f}mm" x2="{rect.width}mm" y2="{baseline_y:.2f}mm" '
            f'stroke="{bl_color}" stroke-width="{weight * 1.5}pt"/>'
        )
        # Descender (dashed)
        desc_y = baseline_y + descender_mm
        lines.append(
            f'<line x1="0" y1="{desc_y:.2f}mm" x2="{rect.width}mm" y2="{desc_y:.2f}mm" '
            f'stroke="{color}" stroke-width="{weight}pt" stroke-dasharray="2,2"/>'
        )
        y += block_height

    return (
        f'<svg style="position:absolute;inset:0;width:100%;height:100%;" '
        f'xmlns="http://www.w3.org/2000/svg">'
        f'{"".join(lines)}</svg>'
    )


@html_primitive("time_slots")
def time_slots(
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
) -> str:
    """Vertical time axis with labeled hour markers."""
    total_minutes = (end_hour - start_hour) * 60
    if total_minutes <= 0:
        return ""

    slots = total_minutes // interval_min
    slot_height = (rect.height - 4) / max(slots, 1)
    label_width = 10  # mm reserved for labels

    items: list[str] = []
    y = 2  # 2mm top padding
    current_min = start_hour * 60

    for i in range(slots + 1):
        hour = current_min // 60
        minute = current_min % 60

        if minute == 0:
            lbl = (label_format.replace("{h}", str(hour))
                   .replace("{hh}", f"{hour:02d}")
                   .replace("{H}", str(hour % 12 or 12))
                   .replace("{ampm}", "am" if hour < 12 else "pm"))
            items.append(
                f'<div style="position:absolute; top:{y:.2f}mm; left:0; '
                f'width:{label_width}mm; font-size:{font_size}pt; '
                f'color:{label_color}; font-family:{font}, Arial, sans-serif; '
                f'line-height:1;">{escape(lbl)}</div>'
            )

        if i < slots:
            dash = ' stroke-dasharray="2,2"' if minute != 0 and half_hour_style == "dashed" else ""
            w = weight if minute == 0 else weight * 0.7
            items.append(
                f'<svg style="position:absolute; top:{y:.2f}mm; left:{label_width}mm; '
                f'width:calc(100% - {label_width}mm); height:1mm;" '
                f'xmlns="http://www.w3.org/2000/svg">'
                f'<line x1="0" y1="0" x2="100%" y2="0" '
                f'stroke="{color}" stroke-width="{w}pt"{dash}/></svg>'
            )

        y += slot_height
        current_min += interval_min

    return "\n".join(items)


@html_primitive("day_number_headers")
def day_number_headers(
    rect: Rect,
    *,
    days: int = 31,
    cell_size_mm: float = 4.0,
    spacing_mm: float = 0.8,
    label_width_mm: float = 25.0,
    color: str = "#999999",
    font_size: float = 5,
    font: str = "Helvetica",
) -> str:
    """Draw day-of-month numbers (1-31) aligned with habit_row cells."""
    items: list[str] = []
    cell_start_x = label_width_mm + 2

    for i in range(days):
        cx = cell_start_x + i * (cell_size_mm + spacing_mm)
        if cx + cell_size_mm > rect.width:
            break
        items.append(
            f'<div style="position:absolute; left:{cx:.2f}mm; top:0; '
            f'width:{cell_size_mm}mm; height:100%; display:flex; '
            f'align-items:center; justify-content:center; '
            f'font-size:{font_size}pt; color:{color}; '
            f'font-family:{font}, Arial, sans-serif;">{i + 1}</div>'
        )

    return "\n".join(items)


@html_primitive("habit_row")
def habit_row(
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
) -> str:
    """Row of checkable cells with label area."""
    if label_width_mm is not None:
        lw = label_width_mm
    elif label:
        lw = max(len(label) * font_size * 0.5 * PT_TO_MM, 20)
    else:
        lw = 0

    items: list[str] = []

    # Label or underline
    if label:
        items.append(
            f'<div style="position:absolute; left:1mm; top:0; width:{lw}mm; '
            f'height:100%; display:flex; align-items:center; '
            f'font-size:{font_size}pt; color:{label_color}; '
            f'font-family:{font}, Arial, sans-serif;">{escape(label)}</div>'
        )
    elif label_underline and lw > 0:
        items.append(
            f'<div style="position:absolute; left:1mm; top:50%; width:{lw - 1}mm; '
            f'border-bottom:0.3pt solid {color};"></div>'
        )

    # Cells
    radius = "border-radius:50%;" if cell_shape == "circle" else ""
    cell_start_x = lw + 2
    cell_top = (rect.height - cell_size_mm) / 2

    for i in range(cells):
        cx = cell_start_x + i * (cell_size_mm + spacing_mm)
        if cx + cell_size_mm > rect.width:
            break
        items.append(
            f'<div style="position:absolute; left:{cx:.2f}mm; top:{cell_top:.2f}mm; '
            f'width:{cell_size_mm}mm; height:{cell_size_mm}mm; '
            f'border:0.5pt solid {color}; {radius}"></div>'
        )

    return "\n".join(items)


@html_primitive("rating_scale")
def rating_scale(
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
) -> str:
    """Row of ratable shapes with optional labels."""
    count = max_val - min_val + 1
    total_width = count * size_mm + (count - 1) * spacing_mm
    start_x = (rect.width - total_width) / 2
    cy = rect.height / 2

    items: list[str] = []
    radius = "border-radius:50%;" if shape == "circle" else ""

    # Left label
    if label_left:
        items.append(
            f'<div style="position:absolute; right:calc(50% + {total_width / 2 + 3}mm); '
            f'top:0; height:100%; display:flex; align-items:center; '
            f'font-size:{font_size}pt; color:{label_color}; '
            f'font-family:{font}, Arial, sans-serif;">{escape(label_left)}</div>'
        )

    # Shapes
    for i in range(count):
        cx = start_x + i * (size_mm + spacing_mm)
        top = cy - size_mm / 2
        items.append(
            f'<div style="position:absolute; left:{cx:.2f}mm; top:{top:.2f}mm; '
            f'width:{size_mm}mm; height:{size_mm}mm; '
            f'border:0.5pt solid {color}; {radius}"></div>'
        )

    # Right label
    if label_right:
        items.append(
            f'<div style="position:absolute; left:calc(50% + {total_width / 2 + 3}mm); '
            f'top:0; height:100%; display:flex; align-items:center; '
            f'font-size:{font_size}pt; color:{label_color}; '
            f'font-family:{font}, Arial, sans-serif;">{escape(label_right)}</div>'
        )

    return "\n".join(items)


@html_primitive("progress_bar")
def progress_bar(
    rect: Rect,
    *,
    segments: int = 10,
    color: str = "#CCCCCC",
    empty_color: str = "#F0F0F0",
    height_mm: float = 5.0,
    spacing_mm: float = 1.0,
) -> str:
    """Segmented progress/completion bar."""
    bar_top = (rect.height - height_mm) / 2
    total_spacing = spacing_mm * (segments - 1)
    seg_width = (rect.width - total_spacing) / segments

    items: list[str] = []
    for i in range(segments):
        sx = i * (seg_width + spacing_mm)
        items.append(
            f'<div style="position:absolute; left:{sx:.2f}mm; top:{bar_top:.2f}mm; '
            f'width:{seg_width:.2f}mm; height:{height_mm}mm; '
            f'background:{empty_color}; border:0.3pt solid {color};"></div>'
        )

    return "\n".join(items)
