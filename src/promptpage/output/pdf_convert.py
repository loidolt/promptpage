"""HTML to PDF/PNG conversion using Playwright or WeasyPrint."""

from __future__ import annotations

import tempfile
from pathlib import Path


def html_to_pdf(html_content: str, output: Path) -> None:
    """Convert an HTML string to a PDF file.

    Tries Playwright (best CSS support) first, falls back to WeasyPrint.
    """
    try:
        _playwright_to_pdf(html_content, output)
        return
    except ImportError:
        pass

    try:
        _weasyprint_to_pdf(html_content, output)
        return
    except ImportError:
        pass

    raise RuntimeError(
        "PDF conversion requires either 'playwright' or 'weasyprint'. "
        "Install with: pip install playwright && playwright install chromium\n"
        "Or: pip install weasyprint"
    )


def html_to_png(html_content: str, output: Path, *, dpi: int = 150) -> None:
    """Convert an HTML string to a PNG screenshot.

    Tries Playwright first, falls back to WeasyPrint.
    """
    try:
        _playwright_to_png(html_content, output, dpi=dpi)
        return
    except ImportError:
        pass

    try:
        _weasyprint_to_png(html_content, output, dpi=dpi)
        return
    except ImportError:
        pass

    raise RuntimeError(
        "PNG preview requires either 'playwright' or 'weasyprint'. "
        "Install with: pip install playwright && playwright install chromium\n"
        "Or: pip install weasyprint"
    )


def _playwright_to_pdf(html_content: str, output: Path) -> None:
    """Convert HTML to PDF using Playwright headless Chromium."""
    from playwright.sync_api import sync_playwright

    with tempfile.NamedTemporaryFile(suffix=".html", mode="w", delete=False,
                                      encoding="utf-8") as f:
        f.write(html_content)
        html_path = f.name

    try:
        with sync_playwright() as p:
            browser = p.chromium.launch()
            page = browser.new_page()
            page.goto(f"file://{html_path}")
            page.pdf(
                path=str(output),
                print_background=True,
                prefer_css_page_size=True,
            )
            browser.close()
    finally:
        Path(html_path).unlink(missing_ok=True)


def _playwright_to_png(html_content: str, output: Path, *, dpi: int = 150) -> None:
    """Convert HTML to PNG using Playwright headless Chromium."""
    from playwright.sync_api import sync_playwright

    with tempfile.NamedTemporaryFile(suffix=".html", mode="w", delete=False,
                                      encoding="utf-8") as f:
        f.write(html_content)
        html_path = f.name

    try:
        # Scale factor for DPI (72 DPI is browser default at 1x)
        scale = dpi / 72.0

        with sync_playwright() as p:
            browser = p.chromium.launch()
            page = browser.new_page(device_scale_factor=scale)
            page.goto(f"file://{html_path}")

            # Wait for content to render
            page.wait_for_load_state("networkidle")

            # Screenshot the first .page element
            page_el = page.query_selector(".page")
            if page_el:
                page_el.screenshot(path=str(output), type="png")
            else:
                page.screenshot(path=str(output), type="png")

            browser.close()
    finally:
        Path(html_path).unlink(missing_ok=True)


def _weasyprint_to_pdf(html_content: str, output: Path) -> None:
    """Convert HTML to PDF using WeasyPrint."""
    from weasyprint import HTML

    HTML(string=html_content).write_pdf(str(output))


def _weasyprint_to_png(html_content: str, output: Path, *, dpi: int = 150) -> None:
    """Convert HTML to PNG using WeasyPrint."""
    from weasyprint import HTML

    HTML(string=html_content).write_png(str(output), resolution=dpi)
