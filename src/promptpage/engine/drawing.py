"""Drawing engine wrapping ReportLab canvas with coordinate conversion and clipping."""

from __future__ import annotations

from contextlib import contextmanager
from typing import Generator

from reportlab.pdfgen.canvas import Canvas

from promptpage.specs.page_spec import MM_TO_PT, Rect


class DrawingEngine:
    """Wraps a ReportLab Canvas with mm-based coordinates and clip-to-rect enforcement.

    All public methods accept millimeters. The Y-axis is flipped so that
    y=0 is the top of the page (natural for page layout), unlike ReportLab's
    bottom-left origin.
    """

    def __init__(self, canvas: Canvas, page_height_mm: float) -> None:
        self._canvas = canvas
        self._page_height_mm = page_height_mm

    def _y(self, y_mm: float) -> float:
        """Convert top-left Y (mm) to ReportLab bottom-left Y (pt)."""
        return (self._page_height_mm - y_mm) * MM_TO_PT

    def _x(self, x_mm: float) -> float:
        """Convert X (mm) to points."""
        return x_mm * MM_TO_PT

    @contextmanager
    def clipped(self, rect: Rect) -> Generator[None, None, None]:
        """Context manager that clips all drawing to the given rect."""
        c = self._canvas
        c.saveState()
        x_pt = self._x(rect.x)
        y_pt = self._y(rect.y + rect.height)  # bottom edge in canvas coords
        w_pt = rect.width * MM_TO_PT
        h_pt = rect.height * MM_TO_PT
        path = c.beginPath()
        path.rect(x_pt, y_pt, w_pt, h_pt)
        c.clipPath(path, stroke=0, fill=0)
        try:
            yield
        finally:
            c.restoreState()

    # --- Drawing methods (all in mm) ---

    def line(self, x1: float, y1: float, x2: float, y2: float) -> None:
        self._canvas.line(self._x(x1), self._y(y1), self._x(x2), self._y(y2))

    def circle(self, cx: float, cy: float, r: float, fill: int = 1, stroke: int = 0) -> None:
        self._canvas.circle(self._x(cx), self._y(cy), r * MM_TO_PT, fill=fill, stroke=stroke)

    def rect(self, r: Rect, stroke: int = 1, fill: int = 0) -> None:
        self._canvas.rect(
            self._x(r.x), self._y(r.y + r.height),
            r.width * MM_TO_PT, r.height * MM_TO_PT,
            stroke=stroke, fill=fill,
        )

    def rounded_rect(self, r: Rect, radius_mm: float,
                     stroke: int = 1, fill: int = 0) -> None:
        self._canvas.roundRect(
            self._x(r.x), self._y(r.y + r.height),
            r.width * MM_TO_PT, r.height * MM_TO_PT,
            radius_mm * MM_TO_PT,
            stroke=stroke, fill=fill,
        )

    def draw_string(self, x: float, y: float, text: str) -> None:
        self._canvas.drawString(self._x(x), self._y(y), text)

    def draw_centred_string(self, x: float, y: float, text: str) -> None:
        self._canvas.drawCentredString(self._x(x), self._y(y), text)

    def draw_right_string(self, x: float, y: float, text: str) -> None:
        self._canvas.drawRightString(self._x(x), self._y(y), text)

    # --- State methods ---

    def set_stroke_color(self, hex_color: str) -> None:
        self._canvas.setStrokeColor(hex_color)

    def set_fill_color(self, hex_color: str) -> None:
        self._canvas.setFillColor(hex_color)

    def set_line_width(self, width_mm: float) -> None:
        self._canvas.setLineWidth(width_mm * MM_TO_PT)

    def set_line_width_pt(self, width_pt: float) -> None:
        """Set line width directly in points (for very thin lines)."""
        self._canvas.setLineWidth(width_pt)

    def set_font(self, name: str, size_pt: float) -> None:
        self._canvas.setFont(name, size_pt)

    def set_dash(self, array: list[float], phase: float = 0) -> None:
        """Set dash pattern. Array values in points."""
        self._canvas.setDash(array, phase)

    def clear_dash(self) -> None:
        self._canvas.setDash([])
