"""Tests for zone tree resolution."""

from promptpage.layout.zone import resolve_zones
from promptpage.specs.page_spec import Rect


def test_leaf_zone():
    """A zone with no split is a leaf — returns primitives."""
    zone = {
        "primitives": [
            {"type": "ruled_lines", "spacing_mm": 7}
        ]
    }
    rect = Rect(10, 10, 100, 200)
    result = resolve_zones(zone, rect)
    assert len(result) == 1
    name, r, prims = result[0]
    assert r == rect
    assert len(prims) == 1


def test_horizontal_split_percentage():
    zone = {
        "split": "horizontal",
        "at": "50%",
        "children": {
            "top": {"primitives": []},
            "bottom": {"primitives": []},
        }
    }
    rect = Rect(0, 0, 100, 200)
    result = resolve_zones(zone, rect)
    assert len(result) == 2
    assert result[0][0] == "top"
    assert result[1][0] == "bottom"
    assert result[0][1].height == 100
    assert result[1][1].height == 100
    assert result[1][1].y == 100


def test_vertical_split_mm():
    zone = {
        "split": "vertical",
        "at_mm": 30,
        "children": {
            "left": {"primitives": []},
            "right": {"primitives": []},
        }
    }
    rect = Rect(0, 0, 100, 200)
    result = resolve_zones(zone, rect)
    assert len(result) == 2
    assert result[0][1].width == 30
    assert result[1][1].width == 70


def test_equal_split():
    zone = {
        "split": "horizontal",
        "equal": 4,
        "children": {
            "a": {"primitives": []},
            "b": {"primitives": []},
            "c": {"primitives": []},
            "d": {"primitives": []},
        }
    }
    rect = Rect(0, 0, 100, 200)
    result = resolve_zones(zone, rect)
    assert len(result) == 4
    for _, r, _ in result:
        assert abs(r.height - 50) < 0.01


def test_ratio_split():
    zone = {
        "split": "horizontal",
        "ratio": [1, 1, 2],
        "children": {
            "a": {"primitives": []},
            "b": {"primitives": []},
            "c": {"primitives": []},
        }
    }
    rect = Rect(0, 0, 100, 200)
    result = resolve_zones(zone, rect)
    assert len(result) == 3
    assert abs(result[0][1].height - 50) < 0.01
    assert abs(result[1][1].height - 50) < 0.01
    assert abs(result[2][1].height - 100) < 0.01


def test_nested_splits():
    zone = {
        "split": "horizontal",
        "at": "50%",
        "children": {
            "top": {
                "split": "vertical",
                "at": "50%",
                "children": {
                    "top_left": {"primitives": []},
                    "top_right": {"primitives": []},
                }
            },
            "bottom": {"primitives": []},
        }
    }
    rect = Rect(0, 0, 100, 200)
    result = resolve_zones(zone, rect)
    assert len(result) == 3
    assert result[0][0] == "top_left"
    assert result[1][0] == "top_right"
    assert result[2][0] == "bottom"


def test_padding():
    zone = {
        "padding_mm": 5,
        "primitives": [],
    }
    rect = Rect(10, 10, 100, 200)
    result = resolve_zones(zone, rect)
    r = result[0][1]
    assert r.x == 15
    assert r.y == 15
    assert r.width == 90
    assert r.height == 190


def test_list_style_children():
    zone = {
        "split": "horizontal",
        "equal": 2,
        "children": [
            {"name": "first", "primitives": []},
            {"name": "second", "primitives": []},
        ]
    }
    rect = Rect(0, 0, 100, 200)
    result = resolve_zones(zone, rect)
    assert len(result) == 2
    assert result[0][0] == "first"
    assert result[1][0] == "second"
