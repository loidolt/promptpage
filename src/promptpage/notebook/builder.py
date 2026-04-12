"""Notebook builder — assembles multi-section documents from notebook YAML configs."""

from __future__ import annotations

from pathlib import Path
from typing import Any

import yaml

from promptpage.config.loader import load_layout, resolve_page_spec
from promptpage.engine.html_engine import build_document
from promptpage.notebook.numbering import PageNumberer
from promptpage.output.html import render_page_html


def build_notebook(config_path: Path, output: Path, layouts_dir: Path | None = None) -> None:
    """Build a multi-section notebook from a notebook YAML config.

    Generates a single HTML file with all pages, then converts to PDF if the
    output path ends with .pdf. Otherwise outputs HTML directly.
    """
    raw = yaml.safe_load(config_path.read_text())
    notebook = raw.get("notebook", raw)

    # Determine layouts directory
    if layouts_dir is None:
        layouts_dir = config_path.parent

    # Load page spec (notebook-level default)
    sections = notebook.get("sections", [])
    if not sections:
        raise ValueError("Notebook has no sections")

    # Compute total pages for numbering
    total_pages = sum(s.get("count", 1) for s in sections)

    # Load all section layouts
    loaded_sections = []
    for section in sections:
        layout_name = section["layout"]
        count = section.get("count", 1)
        page_number_start = section.get("page_number_start")

        layout_path = _find_layout(layout_name, layouts_dir)
        config = load_layout(layout_path)
        spec = resolve_page_spec(config)

        loaded_sections.append({
            "config": config,
            "spec": spec,
            "count": count,
            "page_number_start": page_number_start,
        })

    # Render all pages as HTML
    first_spec = loaded_sections[0]["spec"]
    numberer = PageNumberer(start=1)
    numberer.set_total(total_pages)

    page_htmls: list[str] = []

    for section in loaded_sections:
        config = section["config"]
        spec = section["spec"]
        count = section["count"]

        if section["page_number_start"] is not None:
            numberer.set_start(section["page_number_start"])

        pn_config = None
        if config.global_config and config.global_config.page_number:
            pn_config = config.global_config.page_number.model_dump()

        for i in range(count):
            page_html = render_page_html(
                spec, config.zones,
                decorations=config.decorations,
                page_num=numberer.current,
                total_pages=total_pages,
                page_number_config=pn_config,
            )
            page_htmls.append(page_html)
            numberer.advance()

    # Build complete HTML document
    html_content = build_document(page_htmls, first_spec)

    # Output based on file extension
    if output.suffix.lower() == ".pdf":
        from promptpage.output.pdf_convert import html_to_pdf
        html_to_pdf(html_content, output)
    else:
        output.write_text(html_content, encoding="utf-8")


def _find_layout(name: str, layouts_dir: Path) -> Path:
    """Find a layout YAML file by name."""
    # Try exact path first
    if name.endswith(".yaml") or name.endswith(".yml"):
        path = layouts_dir / name
        if path.exists():
            return path

    # Try with .yaml extension
    path = layouts_dir / f"{name}.yaml"
    if path.exists():
        return path

    # Try in a standard layouts directory
    standard = Path(__file__).parent.parent.parent.parent / "layouts" / f"{name}.yaml"
    if standard.exists():
        return standard

    raise FileNotFoundError(
        f"Layout '{name}' not found. Searched: {layouts_dir}, {standard.parent}"
    )
