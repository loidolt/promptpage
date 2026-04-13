"""SVG export — render a layout to SVG for editing in vector tools."""

from __future__ import annotations

from pathlib import Path
from typing import Any

from reportlab.graphics import renderSVG
from reportlab.graphics.shapes import Circle, Drawing, Line, String
from reportlab.graphics.shapes import Rect as RLRect
from reportlab.lib.colors import HexColor

from promptpage.config.loader import LayoutConfig, resolve_page_spec
from promptpage.layout.zone import resolve_zones
from promptpage.specs.page_spec import MM_TO_PT, PT_TO_MM
from promptpage.specs.validation import clamp_params


def render_svg(config: LayoutConfig, output: Path) -> None:
    """Render a layout config to an SVG file (first page only)."""
    spec = resolve_page_spec(config)

    w_pt = spec.width_pt
    h_pt = spec.height_pt

    drawing = Drawing(w_pt, h_pt)

    # Render zones
    resolved = resolve_zones(config.zones, spec.safe_area)
    for name, rect, primitives in resolved:
        for prim_config in primitives:
            prim_type = prim_config.get("type")
            if not prim_type:
                continue
            params = {k: v for k, v in prim_config.items() if k != "type"}
            params = clamp_params(prim_type, params)
            _render_primitive_svg(drawing, spec.height, rect, prim_type, params)

    # Render decorations
    for deco in config.decorations:
        deco_type = deco.get("type")
        if not deco_type:
            continue
        params = {k: v for k, v in deco.items() if k != "type"}
        params = clamp_params(deco_type, params)
        _render_primitive_svg(drawing, spec.height, spec.safe_area, deco_type, params)

    renderSVG.drawToFile(drawing, str(output))


def _y(page_h: float, y_mm: float) -> float:
    """Convert top-left Y (mm) to SVG Y (pt, top-left origin)."""
    return y_mm * MM_TO_PT


def _x(x_mm: float) -> float:
    return x_mm * MM_TO_PT


def _render_primitive_svg(
    drawing: Drawing,
    page_h: float,
    rect: Any,
    prim_type: str,
    params: dict,
) -> None:
    """Render a primitive to SVG shapes. Supports a subset of primitives."""
    if prim_type == "ruled_lines":
        _svg_ruled_lines(drawing, page_h, rect, **params)
    elif prim_type == "dot_grid":
        _svg_dot_grid(drawing, page_h, rect, **params)
    elif prim_type == "graph_grid":
        _svg_graph_grid(drawing, page_h, rect, **params)
    elif prim_type == "separator":
        _svg_separator(drawing, page_h, rect, **params)
    elif prim_type == "border":
        _svg_border(drawing, page_h, rect, **params)
    elif prim_type == "accent_stripe":
        _svg_accent_stripe(drawing, page_h, rect, **params)
    elif prim_type == "fill":
        _svg_fill(drawing, page_h, rect, **params)
    elif prim_type == "label":
        _svg_label(drawing, page_h, rect, **params)
    # Other primitives can be added as needed


def _svg_ruled_lines(drawing, page_h, rect, *, spacing_mm=7.0, color="#CCCCCC",
                     weight=0.3, style="solid", **kw):
    c = HexColor(color)
    y = rect.y + spacing_mm
    while y <= rect.bottom:
        drawing.add(Line(
            _x(rect.x), _y(page_h, y),
            _x(rect.right), _y(page_h, y),
            strokeColor=c, strokeWidth=weight,
        ))
        y += spacing_mm


def _svg_dot_grid(drawing, page_h, rect, *, spacing_mm=5.0, dot_radius=0.3,
                  color="#BBBBBB", **kw):
    c = HexColor(color)
    r = dot_radius * MM_TO_PT
    x = rect.x + spacing_mm
    while x <= rect.right:
        y = rect.y + spacing_mm
        while y <= rect.bottom:
            drawing.add(Circle(
                _x(x), _y(page_h, y), r,
                fillColor=c, strokeColor=None, strokeWidth=0,
            ))
            y += spacing_mm
        x += spacing_mm


def _svg_graph_grid(drawing, page_h, rect, *, spacing_mm=5.0, color="#CCCCCC",
                    weight=0.2, **kw):
    c = HexColor(color)
    x = rect.x
    while x <= rect.right:
        drawing.add(Line(
            _x(x), _y(page_h, rect.y),
            _x(x), _y(page_h, rect.bottom),
            strokeColor=c, strokeWidth=weight,
        ))
        x += spacing_mm
    y = rect.y
    while y <= rect.bottom:
        drawing.add(Line(
            _x(rect.x), _y(page_h, y),
            _x(rect.right), _y(page_h, y),
            strokeColor=c, strokeWidth=weight,
        ))
        y += spacing_mm


def _svg_separator(drawing, page_h, rect, *, side="bottom", weight=0.5,
                   color="#999999", **kw):
    c = HexColor(color)
    if side == "bottom":
        drawing.add(Line(
            _x(rect.x), _y(page_h, rect.bottom),
            _x(rect.right), _y(page_h, rect.bottom),
            strokeColor=c, strokeWidth=weight,
        ))
    elif side == "top":
        drawing.add(Line(
            _x(rect.x), _y(page_h, rect.y),
            _x(rect.right), _y(page_h, rect.y),
            strokeColor=c, strokeWidth=weight,
        ))
    elif side == "left":
        drawing.add(Line(
            _x(rect.x), _y(page_h, rect.y),
            _x(rect.x), _y(page_h, rect.bottom),
            strokeColor=c, strokeWidth=weight,
        ))
    elif side == "right":
        drawing.add(Line(
            _x(rect.right), _y(page_h, rect.y),
            _x(rect.right), _y(page_h, rect.bottom),
            strokeColor=c, strokeWidth=weight,
        ))


def _svg_border(drawing, page_h, rect, *, color="#999999", weight=0.5, **kw):
    c = HexColor(color)
    drawing.add(RLRect(
        _x(rect.x), _y(page_h, rect.bottom),
        rect.width * MM_TO_PT, rect.height * MM_TO_PT,
        strokeColor=c, strokeWidth=weight, fillColor=None,
    ))


def _svg_accent_stripe(drawing, page_h, rect, *, side="left", width_mm=2.0,
                       color="#3B6B8A", **kw):
    c = HexColor(color)
    if side == "left":
        drawing.add(RLRect(
            _x(rect.x), _y(page_h, rect.bottom),
            width_mm * MM_TO_PT, rect.height * MM_TO_PT,
            strokeColor=None, strokeWidth=0, fillColor=c,
        ))
    elif side == "top":
        drawing.add(RLRect(
            _x(rect.x), _y(page_h, rect.y + width_mm),
            rect.width * MM_TO_PT, width_mm * MM_TO_PT,
            strokeColor=None, strokeWidth=0, fillColor=c,
        ))
    elif side == "right":
        drawing.add(RLRect(
            _x(rect.right - width_mm), _y(page_h, rect.bottom),
            width_mm * MM_TO_PT, rect.height * MM_TO_PT,
            strokeColor=None, strokeWidth=0, fillColor=c,
        ))
    elif side == "bottom":
        drawing.add(RLRect(
            _x(rect.x), _y(page_h, rect.bottom),
            rect.width * MM_TO_PT, width_mm * MM_TO_PT,
            strokeColor=None, strokeWidth=0, fillColor=c,
        ))


def _svg_fill(drawing, page_h, rect, *, color="#F5F5F5", opacity=1.0, **kw):
    c = HexColor(color)
    drawing.add(RLRect(
        _x(rect.x), _y(page_h, rect.bottom),
        rect.width * MM_TO_PT, rect.height * MM_TO_PT,
        strokeColor=None, strokeWidth=0, fillColor=c, fillOpacity=opacity,
    ))


def _svg_label(drawing, page_h, rect, *, text="", font_size=9, font="Helvetica",
               color="#333333", position="top_left", padding_mm=None, **kw):
    if not text:
        return
    c = HexColor(color)
    pad = padding_mm or [0, 0, 0, 0]
    if isinstance(pad, (int, float)):
        pad = [pad] * 4
    elif len(pad) < 4:
        pad = pad + [0] * (4 - len(pad))

    fh = font_size * PT_TO_MM
    if "top" in position:
        y = rect.y + pad[0] + fh
    else:
        y = rect.bottom - pad[2]
    x = rect.x + pad[3]

    drawing.add(String(
        _x(x), _y(page_h, y),
        text, fontName=font, fontSize=font_size, fillColor=c,
    ))
