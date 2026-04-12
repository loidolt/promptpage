"""Tests for layout inheritance (extends + deep merge)."""

from pathlib import Path

import pytest
import yaml

from promptpage.config.inheritance import deep_merge, load_with_inheritance
from promptpage.config.loader import load_layout


class TestDeepMerge:
    def test_simple_override(self):
        base = {"a": 1, "b": 2}
        override = {"b": 3}
        result = deep_merge(base, override)
        assert result == {"a": 1, "b": 3}

    def test_nested_merge(self):
        base = {"a": {"x": 1, "y": 2}}
        override = {"a": {"y": 3, "z": 4}}
        result = deep_merge(base, override)
        assert result == {"a": {"x": 1, "y": 3, "z": 4}}

    def test_list_replaced(self):
        base = {"tags": [1, 2, 3]}
        override = {"tags": [4, 5]}
        result = deep_merge(base, override)
        assert result == {"tags": [4, 5]}

    def test_new_keys_added(self):
        base = {"a": 1}
        override = {"b": 2}
        result = deep_merge(base, override)
        assert result == {"a": 1, "b": 2}

    def test_base_not_mutated(self):
        base = {"a": {"x": 1}}
        override = {"a": {"x": 2}}
        deep_merge(base, override)
        assert base["a"]["x"] == 1


class TestLoadWithInheritance:
    def test_no_extends(self, tmp_path: Path):
        layout = {"page_spec": {"preset": "a5_portrait"}, "zones": {"primitives": []}}
        p = tmp_path / "test.yaml"
        p.write_text(yaml.dump(layout))
        result = load_with_inheritance(p)
        assert result["page_spec"]["preset"] == "a5_portrait"

    def test_extends_base_layout(self, tmp_path: Path):
        base = {
            "meta": {"name": "Base"},
            "page_spec": {"preset": "a5_portrait"},
            "global": {"accent_color": "#000000"},
            "zones": {"primitives": [{"type": "ruled_lines"}]},
        }
        derived = {
            "extends": "base.yaml",
            "meta": {"name": "Derived"},
            "global": {"accent_color": "#FF0000"},
        }
        (tmp_path / "base.yaml").write_text(yaml.dump(base))
        (tmp_path / "derived.yaml").write_text(yaml.dump(derived))

        result = load_with_inheritance(tmp_path / "derived.yaml")
        assert result["meta"]["name"] == "Derived"
        assert result["global"]["accent_color"] == "#FF0000"
        assert result["page_spec"]["preset"] == "a5_portrait"  # inherited
        assert result["zones"]["primitives"][0]["type"] == "ruled_lines"  # inherited

    def test_extends_file_not_found(self, tmp_path: Path):
        derived = {"extends": "nonexistent.yaml", "zones": {"primitives": []}}
        p = tmp_path / "test.yaml"
        p.write_text(yaml.dump(derived))
        with pytest.raises(FileNotFoundError):
            load_with_inheritance(p)

    def test_full_pipeline_with_inheritance(self, tmp_path: Path):
        """Extends a real layout and overrides the accent color."""
        import shutil
        layouts_dir = Path(__file__).parent.parent / "layouts"

        # Copy base layout to tmp
        shutil.copy(layouts_dir / "ruled.yaml", tmp_path / "ruled.yaml")

        derived = {
            "extends": "ruled.yaml",
            "meta": {"name": "Custom Ruled"},
            "global": {"line_color": "#FF0000"},
        }
        p = tmp_path / "custom.yaml"
        p.write_text(yaml.dump(derived))

        config = load_layout(p)
        assert config.meta.name == "Custom Ruled"
