"""Value clamping for primitive parameters."""

from __future__ import annotations

import logging

logger = logging.getLogger(__name__)


def clamp(value: float, min_val: float, max_val: float, field_name: str = "") -> float:
    """Clamp value to [min_val, max_val]. Logs a warning if clamped."""
    if value < min_val:
        logger.warning("Clamped %s from %.2f to minimum %.2f", field_name, value, min_val)
        return min_val
    if value > max_val:
        logger.warning("Clamped %s from %.2f to maximum %.2f", field_name, value, max_val)
        return max_val
    return value


PRIMITIVE_LIMITS: dict[str, dict[str, tuple[float, float]]] = {
    "ruled_lines": {
        "spacing_mm": (3.0, 25.0),
        "weight": (0.05, 1.0),
    },
    "dot_grid": {
        "spacing_mm": (3.0, 20.0),
        "dot_radius": (0.1, 1.5),
    },
    "graph_grid": {
        "spacing_mm": (2.0, 30.0),
        "weight": (0.05, 1.0),
    },
    "label": {
        "font_size": (4.0, 72.0),
    },
    "separator": {
        "weight": (0.1, 3.0),
    },
    "border": {
        "weight": (0.1, 3.0),
        "radius_mm": (0.0, 20.0),
    },
    "accent_stripe": {
        "width_mm": (0.5, 15.0),
    },
    "checkbox_column": {
        "spacing_mm": (4.0, 25.0),
        "size_mm": (1.5, 8.0),
    },
    "page_number": {
        "font_size": (4.0, 24.0),
    },
    "date_field": {
        "font_size": (5.0, 24.0),
    },
    "text_field": {
        "font_size": (5.0, 24.0),
    },
    "isometric_grid": {
        "spacing_mm": (3.0, 20.0),
        "weight": (0.05, 1.0),
    },
    "hex_grid": {
        "spacing_mm": (4.0, 25.0),
        "weight": (0.05, 1.0),
    },
    "music_staff": {
        "staff_spacing_mm": (1.0, 5.0),
        "weight": (0.1, 1.0),
        "gap_mm": (3.0, 30.0),
    },
    "calligraphy_lines": {
        "x_height_mm": (2.0, 15.0),
        "ascender_mm": (1.0, 10.0),
        "descender_mm": (1.0, 10.0),
        "weight": (0.1, 1.0),
    },
    "time_slots": {
        "font_size": (4.0, 14.0),
        "weight": (0.1, 1.0),
    },
    "day_number_headers": {
        "font_size": (4.0, 14.0),
        "cell_size_mm": (2.0, 12.0),
    },
    "habit_row": {
        "cell_size_mm": (2.0, 12.0),
        "font_size": (4.0, 14.0),
    },
    "rating_scale": {
        "size_mm": (2.0, 15.0),
        "font_size": (4.0, 14.0),
    },
    "progress_bar": {
        "height_mm": (2.0, 15.0),
    },
    "numbering_column": {
        "spacing_mm": (3.0, 25.0),
        "font_size": (4.0, 14.0),
    },
    "margin_line": {
        "weight": (0.1, 2.0),
    },
}


def clamp_params(primitive_name: str, params: dict) -> dict:
    """Apply clamping rules to primitive parameters. Returns a new dict."""
    limits = PRIMITIVE_LIMITS.get(primitive_name, {})
    if not limits:
        return params
    result = dict(params)
    for key, (lo, hi) in limits.items():
        if key in result and isinstance(result[key], (int, float)):
            result[key] = clamp(result[key], lo, hi, f"{primitive_name}.{key}")
    return result
