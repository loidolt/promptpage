"""Print production features: bleed, crop marks, registration marks."""

from __future__ import annotations

from reportlab.pdfgen.canvas import Canvas

from promptpage.specs.page_spec import MM_TO_PT, PageSpec


def draw_crop_marks(
    canvas: Canvas,
    spec: PageSpec,
    *,
    bleed_mm: float = 3.0,
    mark_length_mm: float = 5.0,
    mark_offset_mm: float = 3.0,
    color: str = "#000000",
    weight_pt: float = 0.25,
) -> None:
    """Draw crop marks outside the bleed area to indicate trim edges.

    The canvas must be sized to include bleed on all sides.
    Marks are drawn at the four corners of the trim area.
    """
    canvas.saveState()
    canvas.setStrokeColor(color)
    canvas.setLineWidth(weight_pt)

    # Trim box position within the bleed-extended page
    trim_x = bleed_mm * MM_TO_PT
    trim_y = bleed_mm * MM_TO_PT  # bottom in ReportLab coords
    trim_w = spec.width * MM_TO_PT
    trim_h = spec.height * MM_TO_PT

    offset = mark_offset_mm * MM_TO_PT
    length = mark_length_mm * MM_TO_PT

    corners = [
        # (x, y) of each trim corner — in ReportLab coords (bottom-left origin)
        (trim_x, trim_y),                          # bottom-left
        (trim_x + trim_w, trim_y),                  # bottom-right
        (trim_x, trim_y + trim_h),                  # top-left
        (trim_x + trim_w, trim_y + trim_h),         # top-right
    ]

    for cx, cy in corners:
        # Horizontal marks
        if cx == trim_x:  # left side
            canvas.line(cx - offset - length, cy, cx - offset, cy)
        else:  # right side
            canvas.line(cx + offset, cy, cx + offset + length, cy)

        # Vertical marks
        if cy == trim_y:  # bottom
            canvas.line(cx, cy - offset - length, cx, cy - offset)
        else:  # top
            canvas.line(cx, cy + offset, cx, cy + offset + length)

    canvas.restoreState()


def draw_registration_marks(
    canvas: Canvas,
    spec: PageSpec,
    *,
    bleed_mm: float = 3.0,
    mark_offset_mm: float = 10.0,
    size_mm: float = 3.0,
    color: str = "#000000",
    weight_pt: float = 0.25,
) -> None:
    """Draw registration marks (crosshair + circle) at page midpoints."""
    canvas.saveState()
    canvas.setStrokeColor(color)
    canvas.setLineWidth(weight_pt)

    trim_x = bleed_mm * MM_TO_PT
    trim_y = bleed_mm * MM_TO_PT
    trim_w = spec.width * MM_TO_PT
    trim_h = spec.height * MM_TO_PT

    offset = mark_offset_mm * MM_TO_PT
    size = size_mm * MM_TO_PT
    half = size / 2

    # Midpoints of each edge
    marks = [
        (trim_x + trim_w / 2, trim_y - offset),              # bottom center
        (trim_x + trim_w / 2, trim_y + trim_h + offset),     # top center
        (trim_x - offset, trim_y + trim_h / 2),              # left center
        (trim_x + trim_w + offset, trim_y + trim_h / 2),     # right center
    ]

    for mx, my in marks:
        # Crosshair
        canvas.line(mx - half, my, mx + half, my)
        canvas.line(mx, my - half, mx, my + half)
        # Circle
        canvas.circle(mx, my, half * 0.6, stroke=1, fill=0)

    canvas.restoreState()


def bleed_page_size(spec: PageSpec, bleed_mm: float) -> tuple[float, float]:
    """Compute the full page size including bleed on all sides, in points."""
    w = (spec.width + 2 * bleed_mm) * MM_TO_PT
    h = (spec.height + 2 * bleed_mm) * MM_TO_PT
    return (w, h)
