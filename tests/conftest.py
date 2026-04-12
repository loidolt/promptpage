"""Shared test fixtures."""

from pathlib import Path

import pytest

from promptpage.specs.page_spec import PageSpec, Rect

LAYOUTS_DIR = Path(__file__).parent.parent / "layouts"


@pytest.fixture
def a5_spec() -> PageSpec:
    return PageSpec(
        name="A5", width=148, height=210,
        margin_top=15, margin_bottom=15,
        margin_left=15, margin_right=15,
    )


@pytest.fixture
def sample_rect() -> Rect:
    return Rect(x=10, y=10, width=100, height=200)


@pytest.fixture
def tmp_pdf(tmp_path: Path) -> Path:
    return tmp_path / "test.pdf"


@pytest.fixture
def layouts_dir() -> Path:
    return LAYOUTS_DIR
