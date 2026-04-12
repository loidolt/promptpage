"""PNG preview rendering — rasterize a layout to a preview image."""

from __future__ import annotations

import io
import subprocess
import tempfile
from pathlib import Path

from promptpage.config.loader import LayoutConfig, resolve_page_spec
from promptpage.output.pdf import render_layout


def render_preview(
    config: LayoutConfig,
    output: Path,
    *,
    dpi: int = 150,
    page: int = 1,
) -> None:
    """Render a layout to PNG by first creating a PDF then converting.

    Uses sips (macOS) or falls back to a simple PDF-only approach.
    For full preview support, install pdf2image + Pillow.
    """
    # Render to a temporary PDF
    with tempfile.NamedTemporaryFile(suffix=".pdf", delete=False) as tmp:
        tmp_path = Path(tmp.name)

    try:
        render_layout(config, tmp_path, pages=page)
        _pdf_to_png(tmp_path, output, dpi=dpi, page=page)
    finally:
        tmp_path.unlink(missing_ok=True)


def _pdf_to_png(pdf_path: Path, output: Path, *, dpi: int = 150, page: int = 1) -> None:
    """Convert a PDF page to PNG. Tries multiple backends."""
    # Try pdf2image (best quality, requires poppler)
    try:
        from pdf2image import convert_from_path

        images = convert_from_path(
            str(pdf_path), dpi=dpi, first_page=page, last_page=page
        )
        if images:
            images[0].save(str(output), "PNG")
            return
    except (ImportError, Exception):
        # ImportError if pdf2image not installed;
        # PDFInfoNotInstalledError (or other) if poppler missing
        pass

    # Try sips (macOS built-in)
    try:
        subprocess.run(
            ["sips", "-s", "format", "png", str(pdf_path), "--out", str(output)],
            capture_output=True,
            check=True,
        )
        return
    except (FileNotFoundError, subprocess.CalledProcessError):
        pass

    # Fallback: just copy the PDF and warn
    import shutil
    shutil.copy2(pdf_path, output.with_suffix(".pdf"))
    raise RuntimeError(
        f"No PNG converter available. PDF saved to {output.with_suffix('.pdf')}. "
        "Install pdf2image + Pillow for PNG preview support: "
        "pip install pdf2image Pillow"
    )
