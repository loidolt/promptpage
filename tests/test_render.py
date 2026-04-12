"""End-to-end rendering tests — load layout YAML, render HTML, verify output."""

from pathlib import Path

import pytest

from promptpage.config.loader import load_layout
from promptpage.output.html import render_layout

LAYOUTS_DIR = Path(__file__).parent.parent / "layouts"

# All built-in layouts
ALL_LAYOUT_NAMES = [f.stem for f in sorted(LAYOUTS_DIR.glob("*.yaml"))]


@pytest.mark.parametrize("layout_name", ALL_LAYOUT_NAMES)
def test_render_layout(layout_name: str, tmp_path: Path):
    """Each built-in layout should render to valid HTML without error."""
    config = load_layout(LAYOUTS_DIR / f"{layout_name}.yaml")
    output = tmp_path / f"{layout_name}.html"
    render_layout(config, output, pages=1)

    assert output.exists()
    assert output.stat().st_size > 0
    content = output.read_text()
    assert "<!DOCTYPE html>" in content
    assert "@page" in content
    assert 'class="page"' in content


def test_render_multi_page(tmp_path: Path):
    config = load_layout(LAYOUTS_DIR / "ruled.yaml")
    output = tmp_path / "multi.html"
    render_layout(config, output, pages=5)
    assert output.exists()
    content = output.read_text()
    assert content.count('class="page"') == 5


def test_render_with_page_numbers(tmp_path: Path):
    config = load_layout(LAYOUTS_DIR / "daily_planner.yaml")
    output = tmp_path / "numbered.html"
    render_layout(config, output, pages=3)
    assert output.exists()
    content = output.read_text()
    # Should contain page numbers 1, 2, 3
    assert ">1<" in content
    assert ">2<" in content
    assert ">3<" in content


def test_render_html_structure(tmp_path: Path):
    """Verify the HTML has proper document structure."""
    config = load_layout(LAYOUTS_DIR / "daily_planner.yaml")
    output = tmp_path / "structure.html"
    render_layout(config, output, pages=1)
    content = output.read_text()

    # Document structure
    assert "<html" in content
    assert "<head>" in content
    assert "<style>" in content
    assert "<body>" in content

    # Page structure
    assert 'class="page"' in content
    assert 'class="zone"' in content

    # CSS print rules
    assert "@page" in content
    assert "page-break-after" in content


def test_render_zone_positioning(tmp_path: Path):
    """Verify zones have absolute positioning with mm units."""
    config = load_layout(LAYOUTS_DIR / "cornell_notes.yaml")
    output = tmp_path / "zones.html"
    render_layout(config, output, pages=1)
    content = output.read_text()

    # Zones should use mm-based positioning
    assert "mm" in content
    assert "position: absolute" in content or "position:absolute" in content


def test_page_number_uses_valid_flexbox_values(tmp_path: Path):
    """Bug 3: page number must use flex-start/flex-end, not left/right."""
    from promptpage.engine.html_engine import render_page_number
    from promptpage.specs.page_spec import PageSpec

    spec = PageSpec("Test", 148, 210, 15, 15, 15, 15)
    for align, expected in [("left", "flex-start"), ("right", "flex-end"), ("center", "center")]:
        html = render_page_number(spec, {"enabled": True, "align": align}, 1, 10)
        assert f"justify-content:{expected}" in html, (
            f"align={align} should produce justify-content:{expected}"
        )


def test_render_contains_primitives(tmp_path: Path):
    """Verify primitive HTML is present in output."""
    config = load_layout(LAYOUTS_DIR / "todo.yaml")
    output = tmp_path / "primitives.html"
    render_layout(config, output, pages=1)
    content = output.read_text()

    # Should contain checkbox elements (border-radius for circles)
    assert "border-radius" in content or "border:" in content
    # Should contain the label text
    assert "MUST DO TODAY" in content
    # Should contain ruled lines (gradient or svg)
    assert "repeating-linear-gradient" in content or "<line" in content
