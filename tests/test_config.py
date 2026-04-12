"""Tests for config loading, validation, and variable substitution."""

import pytest

from promptpage.config.loader import parse_layout, resolve_page_spec
from promptpage.config.schema import LayoutConfig
from promptpage.layout.variables import substitute_variables


class TestVariableSubstitution:
    def test_simple_substitution(self):
        result = substitute_variables(
            {"color": "{accent}", "size": 5},
            {"accent": "#FF0000"},
        )
        assert result["color"] == "#FF0000"
        assert result["size"] == 5

    def test_nested_substitution(self):
        result = substitute_variables(
            {"outer": {"inner": "{val}"}},
            {"val": "replaced"},
        )
        assert result["outer"]["inner"] == "replaced"

    def test_list_substitution(self):
        result = substitute_variables(
            ["{a}", "{b}", "plain"],
            {"a": "X", "b": "Y"},
        )
        assert result == ["X", "Y", "plain"]

    def test_unknown_var_preserved(self):
        result = substitute_variables("{unknown}", {})
        assert result == "{unknown}"


class TestConfigParsing:
    def test_minimal_preset_config(self):
        raw = {
            "page_spec": {"preset": "a5_portrait"},
            "zones": {"primitives": [{"type": "ruled_lines"}]},
        }
        config = parse_layout(raw)
        assert config.page_spec.preset == "a5_portrait"

    def test_custom_dimensions(self):
        raw = {
            "page_spec": {"width_mm": 140, "height_mm": 200},
            "zones": {"primitives": []},
        }
        config = parse_layout(raw)
        spec = resolve_page_spec(config)
        assert spec.width == 140
        assert spec.height == 200

    def test_missing_preset_and_dims_raises(self):
        raw = {
            "page_spec": {},
            "zones": {"primitives": []},
        }
        with pytest.raises(Exception):
            parse_layout(raw)

    def test_global_variables_substituted(self):
        raw = {
            "page_spec": {"preset": "a5_portrait"},
            "global": {"accent_color": "#FF0000"},
            "zones": {
                "primitives": [
                    {"type": "accent_stripe", "color": "{accent_color}"}
                ]
            },
        }
        config = parse_layout(raw)
        prim = config.zones["primitives"][0]
        assert prim["color"] == "#FF0000"

    def test_binding_config(self):
        raw = {
            "page_spec": {
                "preset": "a5_portrait",
                "binding": {"side": "left", "gutter_mm": 5},
            },
            "zones": {"primitives": []},
        }
        config = parse_layout(raw)
        spec = resolve_page_spec(config)
        # Gutter should increase left margin
        assert spec.margin_left == 20  # 15 (a5 default) + 5

    def test_margin_overrides(self):
        raw = {
            "page_spec": {
                "preset": "a5_portrait",
                "margin_top": 10,
                "margin_bottom": 10,
            },
            "zones": {"primitives": []},
        }
        config = parse_layout(raw)
        spec = resolve_page_spec(config)
        assert spec.margin_top == 10
        assert spec.margin_bottom == 10
        assert spec.margin_left == 15  # preset default unchanged
