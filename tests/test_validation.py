"""Tests for value clamping."""

from promptpage.specs.validation import clamp, clamp_params


def test_clamp_within_range():
    assert clamp(5.0, 1.0, 10.0) == 5.0


def test_clamp_below_minimum():
    assert clamp(0.5, 1.0, 10.0) == 1.0


def test_clamp_above_maximum():
    assert clamp(15.0, 1.0, 10.0) == 10.0


def test_clamp_at_boundary():
    assert clamp(1.0, 1.0, 10.0) == 1.0
    assert clamp(10.0, 1.0, 10.0) == 10.0


def test_clamp_params_ruled_lines():
    params = {"spacing_mm": 1.0, "weight": 5.0, "color": "#CCC"}
    result = clamp_params("ruled_lines", params)
    assert result["spacing_mm"] == 3.0  # clamped up from 1.0
    assert result["weight"] == 1.0  # clamped down from 5.0
    assert result["color"] == "#CCC"  # strings not clamped


def test_clamp_params_unknown_primitive():
    params = {"anything": 999}
    result = clamp_params("unknown_prim", params)
    assert result == params  # no clamping for unknown primitives


def test_clamp_params_no_matching_keys():
    params = {"color": "#000"}
    result = clamp_params("ruled_lines", params)
    assert result == params


def test_all_registered_primitives_have_defaults():
    """Bug 7: every registered HTML primitive must have a PRIMITIVE_DEFAULTS entry."""
    import promptpage.engine.html_primitives  # noqa: F401
    from promptpage.config.defaults import PRIMITIVE_DEFAULTS
    from promptpage.engine.html_registry import list_html_primitives

    registered = set(list_html_primitives())
    defaults = set(PRIMITIVE_DEFAULTS.keys())
    missing = registered - defaults
    assert not missing, f"Primitives missing from PRIMITIVE_DEFAULTS: {missing}"
