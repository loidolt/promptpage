"""Tests for conditional zones (only: odd/even/first/last)."""

from promptpage.layout.zone import resolve_zones
from promptpage.specs.page_spec import Rect


def test_only_odd_on_odd_page():
    zone = {
        "only": "odd",
        "primitives": [{"type": "ruled_lines"}],
    }
    result = resolve_zones(zone, Rect(0, 0, 100, 200), page_num=1)
    assert len(result) == 1  # page 1 is odd


def test_only_odd_on_even_page():
    zone = {
        "only": "odd",
        "primitives": [{"type": "ruled_lines"}],
    }
    result = resolve_zones(zone, Rect(0, 0, 100, 200), page_num=2)
    assert len(result) == 0  # page 2 is even, zone skipped


def test_only_even_on_even_page():
    zone = {
        "only": "even",
        "primitives": [{"type": "ruled_lines"}],
    }
    result = resolve_zones(zone, Rect(0, 0, 100, 200), page_num=4)
    assert len(result) == 1


def test_only_first():
    zone = {
        "only": "first",
        "primitives": [{"type": "label", "text": "Title"}],
    }
    assert len(resolve_zones(zone, Rect(0, 0, 100, 200), page_num=1)) == 1
    assert len(resolve_zones(zone, Rect(0, 0, 100, 200), page_num=2)) == 0


def test_only_last():
    zone = {
        "only": "last",
        "primitives": [{"type": "label", "text": "End"}],
    }
    assert len(resolve_zones(zone, Rect(0, 0, 100, 200), page_num=5, total_pages=5)) == 1
    assert len(resolve_zones(zone, Rect(0, 0, 100, 200), page_num=3, total_pages=5)) == 0


def test_only_not_first():
    zone = {
        "only": "not_first",
        "primitives": [],
    }
    assert len(resolve_zones(zone, Rect(0, 0, 100, 200), page_num=1)) == 0
    assert len(resolve_zones(zone, Rect(0, 0, 100, 200), page_num=2)) == 1


def test_conditional_in_split():
    """Conditional on a child zone within a split."""
    zone = {
        "split": "horizontal",
        "at": "50%",
        "children": {
            "header": {
                "only": "first",
                "primitives": [{"type": "label", "text": "Title Page"}],
            },
            "body": {
                "primitives": [{"type": "ruled_lines"}],
            },
        },
    }
    rect = Rect(0, 0, 100, 200)

    # Page 1: both zones present
    result_p1 = resolve_zones(zone, rect, page_num=1)
    assert len(result_p1) == 2

    # Page 2: only body zone
    result_p2 = resolve_zones(zone, rect, page_num=2)
    assert len(result_p2) == 1
    assert result_p2[0][0] == "body"


def test_no_condition_always_included():
    zone = {"primitives": [{"type": "ruled_lines"}]}
    result = resolve_zones(zone, Rect(0, 0, 100, 200), page_num=99)
    assert len(result) == 1
