"""Primitive registry — maps names to drawing functions."""

from __future__ import annotations

from typing import Any, Callable

from promptpage.engine.drawing import DrawingEngine
from promptpage.specs.page_spec import Rect

PrimitiveFunc = Callable[..., None]

_REGISTRY: dict[str, PrimitiveFunc] = {}
_PARAM_INFO: dict[str, dict[str, Any]] = {}


def primitive(name: str, **param_defaults: Any):
    """Decorator to register a drawing primitive.

    Usage:
        @primitive("ruled_lines")
        def ruled_lines(engine, rect, *, spacing_mm=7, color="#CCC", ...):
            ...
    """
    def decorator(fn: PrimitiveFunc) -> PrimitiveFunc:
        if name in _REGISTRY:
            raise ValueError(f"Primitive '{name}' already registered")
        _REGISTRY[name] = fn
        _PARAM_INFO[name] = param_defaults
        return fn
    return decorator


def get_primitive(name: str) -> PrimitiveFunc:
    if name not in _REGISTRY:
        available = ", ".join(sorted(_REGISTRY.keys()))
        raise ValueError(f"Unknown primitive '{name}'. Available: {available}")
    return _REGISTRY[name]


def list_primitives() -> list[str]:
    return sorted(_REGISTRY.keys())


def get_primitive_info() -> dict[str, dict[str, Any]]:
    """Return registry with default parameter info for catalog display."""
    return dict(_PARAM_INFO)
