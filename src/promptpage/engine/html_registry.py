"""HTML primitive registry — maps names to HTML-generating functions.

HTML primitives have the signature:
    fn(rect: Rect, **params) -> str
They return an HTML fragment string (div, svg, etc.) that renders
the primitive within the given rectangle.
"""

from __future__ import annotations

from typing import Any, Callable

from promptpage.specs.page_spec import Rect

HtmlPrimitiveFunc = Callable[..., str]

_REGISTRY: dict[str, HtmlPrimitiveFunc] = {}
_PARAM_INFO: dict[str, dict[str, Any]] = {}


def html_primitive(name: str, **param_defaults: Any):
    """Decorator to register an HTML primitive.

    Usage:
        @html_primitive("ruled_lines")
        def ruled_lines(rect: Rect, *, spacing_mm=7, color="#CCC", ...) -> str:
            return '<div ...>...</div>'
    """
    def decorator(fn: HtmlPrimitiveFunc) -> HtmlPrimitiveFunc:
        if name in _REGISTRY:
            raise ValueError(f"HTML primitive '{name}' already registered")
        _REGISTRY[name] = fn
        _PARAM_INFO[name] = param_defaults
        return fn
    return decorator


def get_html_primitive(name: str) -> HtmlPrimitiveFunc:
    if name not in _REGISTRY:
        available = ", ".join(sorted(_REGISTRY.keys()))
        raise ValueError(f"Unknown HTML primitive '{name}'. Available: {available}")
    return _REGISTRY[name]


def list_html_primitives() -> list[str]:
    return sorted(_REGISTRY.keys())


def get_html_primitive_info() -> dict[str, dict[str, Any]]:
    """Return registry with default parameter info for catalog display."""
    return dict(_PARAM_INFO)
