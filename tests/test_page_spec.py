"""Tests for PageSpec and Rect core types."""

import pytest

from promptpage.specs.page_spec import MM_TO_PT, PageSpec, Rect


class TestRect:
    def test_basic_properties(self):
        r = Rect(10, 20, 100, 200)
        assert r.right == 110
        assert r.bottom == 220

    def test_pt_conversion(self):
        r = Rect(25.4, 0, 25.4, 0)  # 1 inch = 25.4mm
        x_pt, _, w_pt, _ = r.pt
        assert abs(x_pt - 72.0) < 0.01
        assert abs(w_pt - 72.0) < 0.01

    def test_split_horizontal(self):
        r = Rect(0, 0, 100, 200)
        top, bottom = r.split_horizontal(50)
        assert top.height == 50
        assert top.y == 0
        assert bottom.y == 50
        assert bottom.height == 150
        assert top.width == bottom.width == 100

    def test_split_vertical(self):
        r = Rect(0, 0, 100, 200)
        left, right = r.split_vertical(30)
        assert left.width == 30
        assert right.x == 30
        assert right.width == 70
        assert left.height == right.height == 200

    def test_split_clamps_at_edges(self):
        r = Rect(0, 0, 100, 200)
        top, bottom = r.split_horizontal(250)  # beyond height
        assert top.height == 200
        assert bottom.height == 0

    def test_inset(self):
        r = Rect(10, 10, 100, 200)
        inset = r.inset(5, 5, 5, 5)
        assert inset.x == 15
        assert inset.y == 15
        assert inset.width == 90
        assert inset.height == 190


class TestPageSpec:
    def test_safe_area(self):
        spec = PageSpec(
            name="test", width=210, height=297,
            margin_top=20, margin_bottom=20,
            margin_left=20, margin_right=20,
        )
        sa = spec.safe_area
        assert sa.x == 20
        assert sa.y == 20
        assert sa.width == 170  # 210 - 20 - 20
        assert sa.height == 257  # 297 - 20 - 20

    def test_width_height_pt(self):
        spec = PageSpec(name="test", width=210, height=297)
        assert abs(spec.width_pt - 210 * MM_TO_PT) < 0.01
        assert abs(spec.height_pt - 297 * MM_TO_PT) < 0.01

    def test_with_binding(self):
        spec = PageSpec(
            name="test", width=148, height=210,
            margin_left=15, margin_right=15,
        )
        bound = spec.with_binding("left", 5)
        assert bound.margin_left == 20  # 15 + 5
        assert bound.margin_right == 15  # unchanged

    def test_with_binding_zero_gutter(self):
        spec = PageSpec(name="test", width=148, height=210)
        same = spec.with_binding("left", 0)
        assert same is spec
