"""Tests for custom font loading."""

from pathlib import Path

import pytest

from promptpage.engine.fonts import (
    list_loaded_fonts,
    load_fonts_from_directory,
    register_font,
)


def test_register_font_file_not_found():
    with pytest.raises(FileNotFoundError):
        register_font(Path("/nonexistent/font.ttf"))


def test_register_font_bad_extension(tmp_path: Path):
    bad_file = tmp_path / "font.woff"
    bad_file.write_bytes(b"fake")
    with pytest.raises(ValueError, match="Unsupported font format"):
        register_font(bad_file)


def test_load_fonts_from_empty_directory(tmp_path: Path):
    result = load_fonts_from_directory(tmp_path)
    assert result == []


def test_list_loaded_fonts():
    fonts = list_loaded_fonts()
    assert isinstance(fonts, list)
