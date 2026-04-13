"""Core page geometry types. All dimensions in millimeters."""

from __future__ import annotations

from dataclasses import dataclass
from functools import cached_property

MM_TO_PT = 72.0 / 25.4  # 2.834645669...
PT_TO_MM = 25.4 / 72.0  # 0.352777...


@dataclass(frozen=True)
class Rect:
    """Rectangular region in millimeters. Origin is top-left of the page."""

    x: float
    y: float
    width: float
    height: float

    @cached_property
    def pt(self) -> tuple[float, float, float, float]:
        """Convert to (x, y, width, height) in points for ReportLab."""
        return (
            self.x * MM_TO_PT,
            self.y * MM_TO_PT,
            self.width * MM_TO_PT,
            self.height * MM_TO_PT,
        )

    @property
    def right(self) -> float:
        return self.x + self.width

    @property
    def bottom(self) -> float:
        return self.y + self.height

    def split_horizontal(self, at_mm: float) -> tuple[Rect, Rect]:
        """Split into top and bottom at offset from top edge."""
        at_mm = min(max(at_mm, 0), self.height)
        top = Rect(self.x, self.y, self.width, at_mm)
        bottom = Rect(self.x, self.y + at_mm, self.width, self.height - at_mm)
        return top, bottom

    def split_vertical(self, at_mm: float) -> tuple[Rect, Rect]:
        """Split into left and right at offset from left edge."""
        at_mm = min(max(at_mm, 0), self.width)
        left = Rect(self.x, self.y, at_mm, self.height)
        right = Rect(self.x + at_mm, self.y, self.width - at_mm, self.height)
        return left, right

    def inset(self, top: float = 0, right: float = 0,
              bottom: float = 0, left: float = 0) -> Rect:
        """Return a new Rect inset by the given amounts (mm)."""
        return Rect(
            x=self.x + left,
            y=self.y + top,
            width=self.width - left - right,
            height=self.height - top - bottom,
        )


@dataclass(frozen=True)
class PageSpec:
    """Immutable page geometry specification. All dimensions in mm."""

    name: str
    width: float
    height: float
    margin_top: float = 20.0
    margin_bottom: float = 20.0
    margin_left: float = 20.0
    margin_right: float = 20.0

    @cached_property
    def safe_area(self) -> Rect:
        """The printable area inside all margins."""
        return Rect(
            x=self.margin_left,
            y=self.margin_top,
            width=self.width - self.margin_left - self.margin_right,
            height=self.height - self.margin_top - self.margin_bottom,
        )

    @cached_property
    def width_pt(self) -> float:
        return self.width * MM_TO_PT

    @cached_property
    def height_pt(self) -> float:
        return self.height * MM_TO_PT

    def with_binding(self, side: str = "left", gutter_mm: float = 0) -> PageSpec:
        """Return a new PageSpec with extra gutter margin on the binding side."""
        if gutter_mm <= 0:
            return self
        kwargs = {
            "name": self.name,
            "width": self.width,
            "height": self.height,
            "margin_top": self.margin_top,
            "margin_bottom": self.margin_bottom,
            "margin_left": self.margin_left,
            "margin_right": self.margin_right,
        }
        if side == "left":
            kwargs["margin_left"] = self.margin_left + gutter_mm
        elif side == "right":
            kwargs["margin_right"] = self.margin_right + gutter_mm
        elif side == "top":
            kwargs["margin_top"] = self.margin_top + gutter_mm
        return PageSpec(**kwargs)
