"""Tests for HTML primitive registry and rendering."""

import pytest

from promptpage.engine.html_registry import get_html_primitive, list_html_primitives
from promptpage.specs.page_spec import Rect

# Ensure all HTML primitives are registered
import promptpage.engine.html_primitives  # noqa: F401


def test_all_primitives_registered():
    prims = list_html_primitives()
    expected = {
        "ruled_lines", "dot_grid", "graph_grid",
        "isometric_grid", "hex_grid",
        "separator", "border", "accent_stripe", "fill",
        "columns", "margin_line",
        "label", "page_number", "date_field", "text_field",
        "checkbox_column", "numbering_column",
        "music_staff", "calligraphy_lines", "time_slots",
        "habit_row", "day_number_headers", "rating_scale", "progress_bar",
    }
    assert expected.issubset(set(prims)), f"Missing: {expected - set(prims)}"


def test_get_unknown_primitive():
    with pytest.raises(ValueError, match="Unknown HTML primitive"):
        get_html_primitive("nonexistent_primitive")


class TestPrimitiveRendering:
    """Each HTML primitive should return a non-empty string on valid input."""

    def _render(self, name: str, **params) -> str:
        rect = Rect(20, 20, 100, 200)
        fn = get_html_primitive(name)
        result = fn(rect, **params)
        assert isinstance(result, str)
        return result

    def test_ruled_lines(self):
        html = self._render("ruled_lines", spacing_mm=7, color="#CCC", weight=0.3)
        assert "repeating-linear-gradient" in html
        assert "#CCC" in html

    def test_ruled_lines_dashed(self):
        html = self._render("ruled_lines", spacing_mm=7, style="dashed")
        assert "<svg" in html or "<line" in html

    def test_dot_grid(self):
        html = self._render("dot_grid", spacing_mm=5, dot_radius=0.3)
        assert "<svg" in html
        assert "<circle" in html

    def test_graph_grid(self):
        html = self._render("graph_grid", spacing_mm=5, major_every=5)
        assert "repeating-linear-gradient" in html

    def test_graph_grid_major_lines(self):
        html = self._render("graph_grid", spacing_mm=5, major_every=5,
                            major_color="#888")
        assert "<svg" in html  # major lines drawn as SVG
        assert "#888" in html

    def test_separator(self):
        for side in ["top", "bottom", "left", "right"]:
            html = self._render("separator", side=side)
            assert f"border-{side}" in html

    def test_border(self):
        html = self._render("border", radius_mm=2)
        assert "border:" in html
        assert "border-radius" in html

    def test_accent_stripe(self):
        for side in ["left", "right", "top", "bottom"]:
            html = self._render("accent_stripe", side=side, width_mm=3, color="#3B6B8A")
            assert "background:" in html or "background:#3B6B8A" in html

    def test_fill(self):
        html = self._render("fill", color="#EEEEEE", opacity=0.5)
        assert "#EEEEEE" in html
        assert "opacity" in html

    def test_label(self):
        html = self._render("label", text="Hello", font_size=12, align="center")
        assert "Hello" in html
        assert "12pt" in html

    def test_label_empty(self):
        html = self._render("label", text="")
        assert html == ""

    def test_page_number(self):
        html = self._render("page_number", _page_num=3, _total_pages=10,
                            format="{n} of {total}")
        assert "3 of 10" in html

    def test_date_field(self):
        html = self._render("date_field", format="Date: ____")
        assert "Date: ____" in html

    def test_text_field(self):
        html = self._render("text_field", label="Name:", width_mm=40)
        assert "Name:" in html
        assert "border-bottom" in html

    def test_checkbox_column_square(self):
        html = self._render("checkbox_column", spacing_mm=8, count=5, shape="square")
        assert html.count("border:") >= 5 or html.count("border:0") >= 5

    def test_checkbox_column_circle(self):
        html = self._render("checkbox_column", spacing_mm=8, count=3, shape="circle")
        assert "border-radius:50%" in html

    def test_numbering_column(self):
        html = self._render("numbering_column", spacing_mm=7, start=1)
        assert ">1<" in html
        assert ">2<" in html

    # Grid primitives

    def test_isometric_grid(self):
        html = self._render("isometric_grid", spacing_mm=5)
        assert "<svg" in html
        assert "<line" in html

    def test_hex_grid(self):
        html = self._render("hex_grid", spacing_mm=8)
        assert "<svg" in html
        assert "<polygon" in html

    # Specialty primitives

    def test_music_staff(self):
        html = self._render("music_staff", staff_spacing_mm=2, gap_mm=10)
        assert "<svg" in html
        assert "<line" in html

    def test_calligraphy_lines(self):
        html = self._render("calligraphy_lines", x_height_mm=5,
                            ascender_mm=3, descender_mm=3)
        assert "<svg" in html
        assert "stroke-dasharray" in html  # dashed ascender/descender lines

    def test_time_slots(self):
        html = self._render("time_slots", start_hour=8, end_hour=17, interval_min=60)
        assert "8" in html  # hour label
        assert "17" not in html or "16" in html  # last hour shown

    def test_day_number_headers(self):
        html = self._render("day_number_headers", days=31, cell_size_mm=4)
        assert ">1<" in html
        # With default rect (100mm wide) and label_width_mm=25, only ~15 days fit
        assert ">10<" in html

    def test_habit_row(self):
        html = self._render("habit_row", label="Exercise", cells=7, cell_shape="square")
        assert "Exercise" in html
        assert html.count("border:") >= 7 or html.count("border:0") >= 7

    def test_habit_row_with_underline(self):
        html = self._render("habit_row", label="", cells=7,
                            label_width_mm=25, label_underline=True)
        assert "border-bottom" in html  # label underline

    def test_rating_scale(self):
        html = self._render("rating_scale", min_val=1, max_val=5, shape="circle",
                            label_left="Low", label_right="High")
        assert "border-radius:50%" in html
        assert "Low" in html
        assert "High" in html

    def test_progress_bar(self):
        html = self._render("progress_bar", segments=10, height_mm=5)
        # Should have 10 segment divs
        assert html.count("background:") >= 10

    def test_columns(self):
        html = self._render("columns", count=3, gutter_mm=5, separator_color="#CCC")
        assert "border-left" in html

    def test_columns_no_separator(self):
        html = self._render("columns", count=3, gutter_mm=5)
        assert html == ""  # no separator_color means no output

    def test_margin_line(self):
        html = self._render("margin_line", offset_mm=20, axis="x")
        assert "border-left" in html
        assert "20mm" in html or "20.00mm" in html

    # --- Bug fix regression tests ---

    def test_label_center_position_combined_transform(self):
        """Bug 1: center position must emit a single combined transform, not two."""
        html = self._render("label", text="Centered", position="center")
        assert "translateY(-50%)" in html
        assert "translateX(-50%)" in html
        # Must be a single transform property with both values
        assert "transform:translateY(-50%) translateX(-50%);" in html

    def test_dot_grid_pattern_no_offset(self):
        """Bug 2: dot grid pattern must start at zone origin, not offset by spacing."""
        html = self._render("dot_grid", spacing_mm=5, dot_radius=0.3)
        assert 'x="0"' in html
        assert 'y="0"' in html

    def test_columns_gutter_affects_separator_position(self):
        """Bug 6: columns separator must account for gutter spacing."""
        rect = Rect(0, 0, 100, 100)
        fn = get_html_primitive("columns")
        # With 3 columns and gutter=0: separators at 33.33mm and 66.67mm
        html_no_gutter = fn(rect, count=3, gutter_mm=0, separator_color="#000")
        # With 3 columns and gutter=10: col_width=(100-20)/3=26.67
        # sep1 = 26.67 + 0.5*10 = 31.67mm, sep2 = 53.33 + 1.5*10 = 68.33mm
        html_with_gutter = fn(rect, count=3, gutter_mm=10, separator_color="#000")
        # The separator positions must be different
        assert html_no_gutter != html_with_gutter
