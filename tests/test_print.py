"""Tests for print production features."""

from promptpage.output.print_production import bleed_page_size
from promptpage.specs.page_spec import MM_TO_PT, PageSpec


def _make_spec() -> PageSpec:
    return PageSpec(name="A5", width=148, height=210)


def test_bleed_page_size():
    spec = _make_spec()
    w, h = bleed_page_size(spec, bleed_mm=3)
    expected_w = (148 + 6) * MM_TO_PT
    expected_h = (210 + 6) * MM_TO_PT
    assert abs(w - expected_w) < 0.01
    assert abs(h - expected_h) < 0.01


def test_bleed_page_size_zero():
    spec = _make_spec()
    w, h = bleed_page_size(spec, bleed_mm=0)
    assert abs(w - 148 * MM_TO_PT) < 0.01
    assert abs(h - 210 * MM_TO_PT) < 0.01
