"""PromptPage CLI — render, validate, and catalog printable templates."""

from __future__ import annotations

from pathlib import Path

import click


@click.group()
@click.version_option(package_name="promptpage")
def main() -> None:
    """PromptPage — AI-driven printable notebook template engine."""


@main.command()
@click.argument("config_path", type=click.Path(exists=True, path_type=Path))
@click.option("-o", "--output", type=click.Path(path_type=Path), default=None,
              help="Output path (default: same name with .html or .pdf)")
@click.option("--format", "fmt", type=click.Choice(["html", "pdf"]), default="html",
              help="Output format (default: html)")
@click.option("--pages", type=int, default=1, help="Number of pages to render")
@click.option("--spec", type=str, default=None, help="Override page spec preset")
@click.option("--binding", type=click.Choice(["left", "right", "top"]), default=None)
@click.option("--gutter", type=float, default=0, help="Binding gutter in mm")
def render(config_path: Path, output: Path | None, fmt: str, pages: int,
           spec: str | None, binding: str | None, gutter: float) -> None:
    """Render a layout YAML to HTML or PDF."""
    from promptpage.config.loader import load_layout

    config = load_layout(config_path)

    # Apply CLI overrides
    if spec:
        config.page_spec.preset = spec
    if binding and gutter > 0:
        from promptpage.config.schema import BindingConfig
        config.page_spec.binding = BindingConfig(side=binding, gutter_mm=gutter)

    if fmt == "pdf":
        if output is None:
            output = config_path.with_suffix(".pdf")
        from promptpage.output.html import render_layout_to_string
        from promptpage.output.pdf_convert import html_to_pdf
        html_content = render_layout_to_string(config, pages=pages)
        html_to_pdf(html_content, output)
    else:
        if output is None:
            output = config_path.with_suffix(".html")
        from promptpage.output.html import render_layout
        render_layout(config, output, pages=pages)

    click.echo(f"Rendered {pages} page(s) → {output}")


@main.command()
@click.argument("config_path", type=click.Path(exists=True, path_type=Path))
@click.option("-o", "--output", type=click.Path(path_type=Path), default=None,
              help="Output PNG path")
@click.option("--dpi", type=int, default=150, help="Preview DPI (default: 150)")
def preview(config_path: Path, output: Path | None, dpi: int) -> None:
    """Render a layout to PNG for quick preview (first page only)."""
    from promptpage.config.loader import load_layout
    from promptpage.output.html import render_layout_to_string
    from promptpage.output.pdf_convert import html_to_png

    config = load_layout(config_path)

    if output is None:
        output = config_path.with_suffix(".png")

    html_content = render_layout_to_string(config, pages=1)

    try:
        html_to_png(html_content, output, dpi=dpi)
        click.echo(f"Preview → {output}")
    except RuntimeError as e:
        click.echo(str(e), err=True)


@main.command()
@click.argument("config_path", type=click.Path(exists=True, path_type=Path))
def validate(config_path: Path) -> None:
    """Validate a layout YAML without rendering."""
    from promptpage.config.loader import load_layout

    try:
        config = load_layout(config_path)
        name = config.meta.name or config_path.stem
        click.echo(f"Valid: {name}")
    except Exception as e:
        click.echo(f"Invalid: {e}", err=True)
        raise SystemExit(1)


@main.command()
def catalog() -> None:
    """List all available drawing primitives with their parameters."""
    from promptpage.config.defaults import PRIMITIVE_DEFAULTS

    for name in sorted(PRIMITIVE_DEFAULTS.keys()):
        params = PRIMITIVE_DEFAULTS[name]
        click.echo(f"\n  {name}")
        for key, default in params.items():
            click.echo(f"    {key}: {default}")


@main.command()
@click.argument("config_path", type=click.Path(exists=True, path_type=Path))
@click.option("-o", "--output", type=click.Path(path_type=Path), required=True,
              help="Output PDF path")
@click.option("--layouts-dir", type=click.Path(exists=True, path_type=Path), default=None,
              help="Directory containing layout YAML files")
def notebook(config_path: Path, output: Path, layouts_dir: Path | None) -> None:
    """Assemble a multi-section notebook PDF."""
    from promptpage.notebook.builder import build_notebook

    build_notebook(config_path, output, layouts_dir=layouts_dir)
    click.echo(f"Notebook assembled → {output}")


@main.command()
@click.argument("description")
@click.option("-o", "--output", type=click.Path(path_type=Path), default=None,
              help="Output YAML path (default: generated_layout.yaml)")
@click.option("--pdf", type=click.Path(path_type=Path), default=None,
              help="Also render to this PDF path")
@click.option("--html", "html_out", type=click.Path(path_type=Path), default=None,
              help="Also render to this HTML path")
@click.option("--pages", type=int, default=1, help="Number of pages if rendering")
@click.option("--model", type=str, default="claude-sonnet-4-20250514",
              help="Claude model to use")
@click.option("--api-key", type=str, default=None, envvar="ANTHROPIC_API_KEY",
              help="Anthropic API key (or set ANTHROPIC_API_KEY)")
def generate(description: str, output: Path | None, pdf: Path | None,
             html_out: Path | None, pages: int, model: str,
             api_key: str | None) -> None:
    """AI-generate a layout from a natural language description.

    Example: promptpage generate "A5 weekly meal planner with grocery list sidebar"
    """
    from promptpage.ai.generate import GenerationError, generate_layout

    if output is None:
        output = Path("generated_layout.yaml")

    try:
        config = generate_layout(
            description,
            api_key=api_key,
            model=model,
            output_yaml=output,
            output_html=html_out,
            output_pdf=pdf,
            pages=pages,
        )
        click.echo(f"Generated layout → {output}")
        if html_out:
            click.echo(f"Rendered {pages} page(s) → {html_out}")
        if pdf:
            click.echo(f"Rendered {pages} page(s) → {pdf}")
    except GenerationError as e:
        click.echo(f"Generation failed: {e}", err=True)
        raise SystemExit(1)


@main.command()
@click.argument("config_path", type=click.Path(exists=True, path_type=Path))
@click.argument("feedback")
@click.option("-o", "--output", type=click.Path(path_type=Path), default=None,
              help="Output YAML path (default: overwrites input)")
@click.option("--pdf", type=click.Path(path_type=Path), default=None,
              help="Also render refined layout to PDF")
@click.option("--html", "html_out", type=click.Path(path_type=Path), default=None,
              help="Also render refined layout to HTML")
@click.option("--model", type=str, default="claude-sonnet-4-20250514",
              help="Claude model to use")
@click.option("--api-key", type=str, default=None, envvar="ANTHROPIC_API_KEY",
              help="Anthropic API key (or set ANTHROPIC_API_KEY)")
@click.option("--no-preview", is_flag=True, help="Don't include preview image in prompt")
def refine(config_path: Path, feedback: str, output: Path | None,
           pdf: Path | None, html_out: Path | None, model: str,
           api_key: str | None, no_preview: bool) -> None:
    """Refine an existing layout based on feedback.

    Example: promptpage refine my_layout.yaml "make the schedule column wider"
    """
    from promptpage.ai.generate import GenerationError
    from promptpage.ai.refine import refine_layout
    from promptpage.config.loader import load_layout

    config = load_layout(config_path)
    current_yaml = config_path.read_text()

    if output is None:
        output = config_path

    try:
        refined_config, refined_yaml = refine_layout(
            config, feedback,
            current_yaml=current_yaml,
            api_key=api_key,
            model=model,
            include_preview=not no_preview,
        )
        output.write_text(refined_yaml)
        click.echo(f"Refined layout → {output}")

        if html_out:
            from promptpage.output.html import render_layout as render_html
            render_html(refined_config, html_out, pages=1)
            click.echo(f"Rendered → {html_out}")

        if pdf:
            from promptpage.output.html import render_layout_to_string
            from promptpage.output.pdf_convert import html_to_pdf
            html_content = render_layout_to_string(refined_config, pages=1)
            html_to_pdf(html_content, pdf)
            click.echo(f"Rendered → {pdf}")

    except GenerationError as e:
        click.echo(f"Refinement failed: {e}", err=True)
        raise SystemExit(1)


@main.command()
@click.argument("input_pdf", type=click.Path(exists=True, path_type=Path))
@click.option("-o", "--output", type=click.Path(path_type=Path), required=True,
              help="Output imposed PDF path")
@click.option("--mode", type=click.Choice(["booklet", "2up"]), default="booklet",
              help="Imposition mode (default: booklet)")
def impose(input_pdf: Path, output: Path, mode: str) -> None:
    """Impose a PDF for print finishing (booklet or 2-up)."""
    from promptpage.output.imposition import impose_booklet, impose_2up

    try:
        if mode == "booklet":
            impose_booklet(input_pdf, output)
        else:
            impose_2up(input_pdf, output)
        click.echo(f"Imposed ({mode}) → {output}")
    except ImportError as e:
        click.echo(f"Imposition requires pypdf: {e}", err=True)
        raise SystemExit(1)


@main.command()
@click.argument("config_path", type=click.Path(exists=True, path_type=Path))
@click.option("-o", "--output", type=click.Path(path_type=Path), default=None,
              help="Output SVG path")
def svg(config_path: Path, output: Path | None) -> None:
    """Export layout to SVG (first page only)."""
    from promptpage.config.loader import load_layout
    from promptpage.output.svg import render_svg

    config = load_layout(config_path)

    if output is None:
        output = config_path.with_suffix(".svg")

    render_svg(config, output)
    click.echo(f"SVG exported → {output}")


@main.command("load-fonts")
@click.argument("fonts_dir", type=click.Path(exists=True, path_type=Path))
def load_fonts(fonts_dir: Path) -> None:
    """Register all TTF/OTF fonts from a directory."""
    from promptpage.engine.fonts import load_fonts_from_directory

    registered = load_fonts_from_directory(fonts_dir)
    if registered:
        for name in registered:
            click.echo(f"  Registered: {name}")
        click.echo(f"Loaded {len(registered)} font(s)")
    else:
        click.echo("No TTF/OTF fonts found in directory")


if __name__ == "__main__":
    main()
