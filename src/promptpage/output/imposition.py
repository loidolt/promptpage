"""Imposition — reorder and position pages for print finishing.

Supports:
- Booklet (saddle stitch): pages rearranged for folding into a booklet
- 2-up: two pages side by side on a larger sheet
"""

from __future__ import annotations

import io
import math
from pathlib import Path

from reportlab.lib.units import mm as RL_MM
from reportlab.pdfgen.canvas import Canvas

from promptpage.specs.page_spec import MM_TO_PT


def impose_booklet(input_pdf: Path, output_pdf: Path) -> None:
    """Impose a PDF for saddle-stitch booklet printing.

    Takes an existing PDF and rearranges pages so that when printed
    double-sided on larger sheets and folded, the pages are in order.

    The output sheet is landscape, with two input pages side by side.
    Page count is padded to a multiple of 4 with blank pages.

    Requires PyPDF2 or pypdf.
    """
    pages = _read_pdf_pages(input_pdf)
    n = len(pages)

    # Pad to multiple of 4
    while len(pages) % 4 != 0:
        pages.append(None)  # blank page

    total = len(pages)

    # Compute booklet page order
    # For a booklet, sheets are nested. Each sheet has front and back.
    # Sheet order: (last, first), (second, second-to-last), ...
    sheet_pairs = []
    for i in range(total // 4):
        # Front of sheet: right=first unassigned, left=last unassigned
        # Back of sheet: left=second unassigned, right=second-to-last
        front_left = total - 1 - (2 * i)
        front_right = 2 * i
        back_left = 2 * i + 1
        back_right = total - 2 - (2 * i)
        sheet_pairs.append((front_left, front_right))  # front
        sheet_pairs.append((back_left, back_right))  # back

    _write_imposed_pdf(pages, sheet_pairs, output_pdf)


def impose_2up(input_pdf: Path, output_pdf: Path) -> None:
    """Place two pages side by side on each output sheet.

    Simple 2-up layout — no reordering. Useful for printing two
    half-letter pages on one letter sheet, etc.
    """
    pages = _read_pdf_pages(input_pdf)

    # Pad to even count
    if len(pages) % 2 != 0:
        pages.append(None)

    pairs = []
    for i in range(0, len(pages), 2):
        pairs.append((i, i + 1))

    _write_imposed_pdf(pages, pairs, output_pdf)


def _read_pdf_pages(pdf_path: Path) -> list:
    """Read all pages from a PDF. Returns list of page objects."""
    try:
        from pypdf import PdfReader
    except ImportError:
        try:
            from PyPDF2 import PdfReader
        except ImportError:
            raise ImportError(
                "Imposition requires pypdf or PyPDF2. "
                "Install with: pip install pypdf"
            )

    reader = PdfReader(str(pdf_path))
    return list(reader.pages)


def _write_imposed_pdf(
    pages: list,
    pairs: list[tuple[int, int]],
    output_pdf: Path,
) -> None:
    """Write imposed PDF with page pairs placed side by side."""
    try:
        from pypdf import PdfReader, PdfWriter, PageObject, Transformation
    except ImportError:
        from PyPDF2 import PdfReader, PdfWriter, PageObject, Transformation

    if not pages:
        return

    # Get dimensions from first non-None page
    first_page = next(p for p in pages if p is not None)
    page_w = float(first_page.mediabox.width)
    page_h = float(first_page.mediabox.height)

    # Output sheet: landscape, double the page width
    sheet_w = page_w * 2
    sheet_h = page_h

    writer = PdfWriter()

    for left_idx, right_idx in pairs:
        # Create a blank sheet
        sheet = PageObject.create_blank_page(width=sheet_w, height=sheet_h)

        # Place left page
        left_page = pages[left_idx] if left_idx < len(pages) else None
        if left_page is not None:
            sheet.merge_page(left_page)

        # Place right page (translated to the right half)
        right_page = pages[right_idx] if right_idx < len(pages) else None
        if right_page is not None:
            right_copy = PageObject.create_blank_page(width=sheet_w, height=sheet_h)
            right_copy.merge_translated_page(right_page, page_w, 0)
            sheet.merge_page(right_copy)

        writer.add_page(sheet)

    with open(output_pdf, "wb") as f:
        writer.write(f)
