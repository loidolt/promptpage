"""Custom font loading — register TTF/OTF fonts for use in layouts."""

from __future__ import annotations

import logging
from pathlib import Path

from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont

logger = logging.getLogger(__name__)

_loaded_fonts: set[str] = set()


def register_font(font_path: Path, name: str | None = None) -> str:
    """Register a TTF or OTF font file for use in layouts.

    Args:
        font_path: Path to the .ttf or .otf file.
        name: Font name to register. Defaults to the filename stem.

    Returns:
        The registered font name (use this in layout configs).
    """
    if not font_path.exists():
        raise FileNotFoundError(f"Font file not found: {font_path}")

    suffix = font_path.suffix.lower()
    if suffix not in (".ttf", ".otf"):
        raise ValueError(f"Unsupported font format '{suffix}'. Use .ttf or .otf")

    font_name = name or font_path.stem

    if font_name in _loaded_fonts:
        return font_name

    try:
        pdfmetrics.registerFont(TTFont(font_name, str(font_path)))
        _loaded_fonts.add(font_name)
        logger.info("Registered font '%s' from %s", font_name, font_path)
    except Exception as e:
        raise ValueError(f"Failed to register font '{font_name}': {e}") from e

    return font_name


def register_font_family(
    family_name: str,
    regular: Path | None = None,
    bold: Path | None = None,
    italic: Path | None = None,
    bold_italic: Path | None = None,
) -> str:
    """Register a font family with multiple styles.

    Args:
        family_name: The family name to register.
        regular: Path to the regular weight font file.
        bold: Path to the bold weight font file.
        italic: Path to the italic font file.
        bold_italic: Path to the bold italic font file.

    Returns:
        The family name.
    """
    from reportlab.pdfbase.pdfmetrics import registerFontFamily

    names = {}
    if regular:
        names["normal"] = register_font(regular, f"{family_name}")
    if bold:
        names["bold"] = register_font(bold, f"{family_name}-Bold")
    if italic:
        names["italic"] = register_font(italic, f"{family_name}-Italic")
    if bold_italic:
        names["boldItalic"] = register_font(bold_italic, f"{family_name}-BoldItalic")

    if names:
        registerFontFamily(
            family_name,
            normal=names.get("normal", family_name),
            bold=names.get("bold", names.get("normal", family_name)),
            italic=names.get("italic", names.get("normal", family_name)),
            boldItalic=names.get("boldItalic", names.get("bold", names.get("normal", family_name))),
        )

    return family_name


def load_fonts_from_directory(fonts_dir: Path) -> list[str]:
    """Register all TTF/OTF fonts found in a directory.

    Returns list of registered font names.
    """
    registered = []
    for ext in ("*.ttf", "*.otf"):
        for font_path in sorted(fonts_dir.glob(ext)):
            try:
                name = register_font(font_path)
                registered.append(name)
            except Exception as e:
                logger.warning("Skipping font %s: %s", font_path, e)
    return registered


def list_loaded_fonts() -> list[str]:
    """Return list of all custom-loaded font names."""
    return sorted(_loaded_fonts)
