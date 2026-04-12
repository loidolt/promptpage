"""Tests for notebook assembly."""

from pathlib import Path

import pytest

from promptpage.notebook.builder import build_notebook

NOTEBOOKS_DIR = Path(__file__).parent.parent / "notebooks"
LAYOUTS_DIR = Path(__file__).parent.parent / "layouts"

NOTEBOOK_NAMES = [f.stem for f in sorted(NOTEBOOKS_DIR.glob("*.yaml"))] if NOTEBOOKS_DIR.exists() else []


@pytest.mark.parametrize("notebook_name", NOTEBOOK_NAMES)
def test_build_notebook_html(notebook_name: str, tmp_path: Path):
    """Each example notebook should assemble to HTML without error."""
    config_path = NOTEBOOKS_DIR / f"{notebook_name}.yaml"
    output = tmp_path / f"{notebook_name}.html"
    build_notebook(config_path, output, layouts_dir=LAYOUTS_DIR)

    assert output.exists()
    assert output.stat().st_size > 0
    content = output.read_text()
    assert "<!DOCTYPE html>" in content
    assert 'class="page"' in content
