"""Grid and line HTML primitives using CSS gradients and inline SVG."""

import math
import uuid

from promptpage.engine.html_registry import html_primitive
from promptpage.specs.page_spec import Rect


def _uid() -> str:
    """Generate a short unique ID for SVG pattern references."""
    return uuid.uuid4().hex[:8]


@html_primitive("ruled_lines")
def ruled_lines(
    rect: Rect,
    *,
    spacing_mm: float = 7.0,
    color: str = "#CCCCCC",
    weight: float = 0.3,
    style: str = "solid",
) -> str:
    """Horizontal ruled lines filling the zone using CSS gradient."""
    weight_mm = weight * 0.353  # pt to mm (approximate)
    if style == "dashed":
        # Use SVG for dashed lines
        lines: list[str] = []
        y = spacing_mm
        while y <= rect.height:
            lines.append(
                f'<line x1="0" y1="{y}mm" x2="{rect.width}mm" y2="{y}mm" '
                f'stroke="{color}" stroke-width="{weight}pt" '
                f'stroke-dasharray="4,2"/>'
            )
            y += spacing_mm
        return (
            f'<svg style="position:absolute;inset:0;width:100%;height:100%;" '
            f'xmlns="http://www.w3.org/2000/svg">'
            f'{"".join(lines)}</svg>'
        )

    # Solid lines — use repeating-linear-gradient
    return (
        f'<div style="position:absolute; inset:0; '
        f'background: repeating-linear-gradient('
        f'to bottom, '
        f'transparent, '
        f'transparent calc({spacing_mm}mm - {weight_mm:.3f}mm), '
        f'{color} calc({spacing_mm}mm - {weight_mm:.3f}mm), '
        f'{color} {spacing_mm}mm); '
        f'background-position: 0 0;"></div>'
    )


@html_primitive("dot_grid")
def dot_grid(
    rect: Rect,
    *,
    spacing_mm: float = 5.0,
    dot_radius: float = 0.3,
    color: str = "#BBBBBB",
) -> str:
    """Dot grid pattern using inline SVG with a repeating pattern."""
    uid = _uid()
    return (
        f'<svg style="position:absolute;inset:0;width:100%;height:100%;" '
        f'xmlns="http://www.w3.org/2000/svg">'
        f'<defs><pattern id="dots-{uid}" x="0" y="0" '
        f'width="{spacing_mm}mm" height="{spacing_mm}mm" patternUnits="userSpaceOnUse">'
        f'<circle cx="{spacing_mm / 2}mm" cy="{spacing_mm / 2}mm" '
        f'r="{dot_radius}mm" fill="{color}"/>'
        f'</pattern></defs>'
        f'<rect width="100%" height="100%" fill="url(#dots-{uid})"/>'
        f'</svg>'
    )


@html_primitive("graph_grid")
def graph_grid(
    rect: Rect,
    *,
    spacing_mm: float = 5.0,
    color: str = "#CCCCCC",
    weight: float = 0.2,
    major_every: int | None = None,
    major_color: str | None = None,
    major_weight: float = 0.5,
) -> str:
    """Square grid with optional major lines using CSS gradients."""
    weight_mm = weight * 0.353
    major_weight_mm = major_weight * 0.353

    # Minor grid via CSS gradient (both axes)
    css = (
        f'background: '
        f'repeating-linear-gradient(to right, {color}, {color} {weight_mm:.3f}mm, '
        f'transparent {weight_mm:.3f}mm, transparent {spacing_mm}mm), '
        f'repeating-linear-gradient(to bottom, {color}, {color} {weight_mm:.3f}mm, '
        f'transparent {weight_mm:.3f}mm, transparent {spacing_mm}mm);'
    )

    result = f'<div style="position:absolute; inset:0; {css}"></div>'

    # Major lines overlay via SVG
    if major_every and major_every > 0:
        mc = major_color or color
        major_spacing = spacing_mm * major_every
        lines: list[str] = []

        # Vertical major lines
        x = major_spacing
        while x <= rect.width:
            lines.append(
                f'<line x1="{x}mm" y1="0" x2="{x}mm" y2="{rect.height}mm" '
                f'stroke="{mc}" stroke-width="{major_weight}pt"/>'
            )
            x += major_spacing

        # Horizontal major lines
        y = major_spacing
        while y <= rect.height:
            lines.append(
                f'<line x1="0" y1="{y}mm" x2="{rect.width}mm" y2="{y}mm" '
                f'stroke="{mc}" stroke-width="{major_weight}pt"/>'
            )
            y += major_spacing

        if lines:
            result += (
                f'\n<svg style="position:absolute;inset:0;width:100%;height:100%;" '
                f'xmlns="http://www.w3.org/2000/svg">'
                f'{"".join(lines)}</svg>'
            )

    return result


@html_primitive("isometric_grid")
def isometric_grid(
    rect: Rect,
    *,
    spacing_mm: float = 5.0,
    color: str = "#CCCCCC",
    weight: float = 0.2,
) -> str:
    """Triangular/isometric grid using inline SVG."""
    row_height = spacing_mm * math.sin(math.radians(60))
    lines: list[str] = []

    # Lines at 60 degrees (top-left to bottom-right)
    y_start = 0.0
    while y_start <= rect.height + rect.width:
        x1, y1 = 0, y_start
        x2 = (rect.height - y_start) / math.tan(math.radians(60)) if y_start < rect.height else 0
        y2 = rect.height
        if y1 < 0:
            x1 = -y_start / math.tan(math.radians(60))
            y1 = 0
        lines.append(
            f'<line x1="{x1:.2f}mm" y1="{y1:.2f}mm" '
            f'x2="{min(x2, rect.width):.2f}mm" y2="{min(y2, rect.height):.2f}mm" '
            f'stroke="{color}" stroke-width="{weight}pt"/>'
        )
        y_start += row_height

    # Lines at 120 degrees (top-right to bottom-left)
    y_start = 0.0
    while y_start <= rect.height + rect.width:
        x1, y1 = rect.width, y_start
        x2 = rect.width - (rect.height - y_start) / math.tan(math.radians(60))
        y2 = rect.height
        if y1 < 0:
            x1 = rect.width + y_start / math.tan(math.radians(60))
            y1 = 0
        lines.append(
            f'<line x1="{x1:.2f}mm" y1="{y1:.2f}mm" '
            f'x2="{max(x2, 0):.2f}mm" y2="{min(y2, rect.height):.2f}mm" '
            f'stroke="{color}" stroke-width="{weight}pt"/>'
        )
        y_start += row_height

    # Horizontal lines
    y = 0.0
    while y <= rect.height:
        lines.append(
            f'<line x1="0" y1="{y:.2f}mm" x2="{rect.width}mm" y2="{y:.2f}mm" '
            f'stroke="{color}" stroke-width="{weight}pt"/>'
        )
        y += row_height

    return (
        f'<svg style="position:absolute;inset:0;width:100%;height:100%;" '
        f'xmlns="http://www.w3.org/2000/svg">'
        f'{"".join(lines)}</svg>'
    )


@html_primitive("hex_grid")
def hex_grid(
    rect: Rect,
    *,
    spacing_mm: float = 8.0,
    color: str = "#CCCCCC",
    weight: float = 0.2,
) -> str:
    """Hexagonal grid using inline SVG."""
    size = spacing_mm / 2
    hex_h = size * math.sqrt(3)
    col_step = size * 1.5
    row_step = hex_h

    hexagons: list[str] = []
    col = 0
    cx = size
    while cx - size <= rect.width:
        offset_y = (hex_h / 2) if col % 2 == 1 else 0
        cy = hex_h / 2 + offset_y

        while cy - hex_h / 2 <= rect.height:
            points = []
            for i in range(6):
                angle = math.radians(60 * i)
                px = cx + size * math.cos(angle)
                py = cy + size * math.sin(angle)
                points.append(f"{px:.2f}mm,{py:.2f}mm")
            hexagons.append(
                f'<polygon points="{" ".join(points)}" '
                f'fill="none" stroke="{color}" stroke-width="{weight}pt"/>'
            )
            cy += row_step

        cx += col_step
        col += 1

    return (
        f'<svg style="position:absolute;inset:0;width:100%;height:100%;" '
        f'xmlns="http://www.w3.org/2000/svg">'
        f'{"".join(hexagons)}</svg>'
    )
