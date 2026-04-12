"""Iterative refinement — render preview, re-prompt with image, adjust layout."""

from __future__ import annotations

import base64
import io
import logging
import tempfile
from pathlib import Path
from typing import Any

import yaml

from promptpage.ai.generate import GenerationError, _call_api_with_image, _extract_yaml
from promptpage.ai.prompt import build_system_prompt
from promptpage.config.loader import parse_layout, resolve_page_spec
from promptpage.config.schema import LayoutConfig

logger = logging.getLogger(__name__)


def refine_layout(
    config: LayoutConfig,
    feedback: str,
    *,
    current_yaml: str | None = None,
    api_key: str | None = None,
    model: str = "claude-sonnet-4-20250514",
    include_preview: bool = True,
) -> tuple[LayoutConfig, str]:
    """Refine an existing layout based on user feedback.

    Optionally includes a rendered preview image in the prompt so the AI
    can see what the current layout looks like.

    Args:
        config: The current layout config to refine.
        feedback: User's refinement request (e.g., "make the schedule column wider").
        current_yaml: The current YAML string. If None, reconstructed from config.
        api_key: Anthropic API key.
        model: Claude model to use.
        include_preview: Whether to render and include a preview image.

    Returns:
        Tuple of (refined LayoutConfig, refined YAML string).
    """
    system_prompt = build_system_prompt()

    # Build the current YAML representation
    if current_yaml is None:
        current_yaml = _config_to_yaml(config)

    # Build messages
    messages: list[dict[str, Any]] = []

    # First message: show the current layout
    user_content: list[dict[str, Any]] = []

    if include_preview:
        preview_data = _render_preview_base64(config)
        if preview_data:
            user_content.append({
                "type": "image",
                "source": {
                    "type": "base64",
                    "media_type": "image/png",
                    "data": preview_data,
                },
            })

    user_content.append({
        "type": "text",
        "text": (
            f"Here is the current layout YAML:\n\n```yaml\n{current_yaml}\n```\n\n"
            f"Please modify this layout based on the following feedback:\n{feedback}\n\n"
            "Output ONLY the complete modified YAML. No explanations."
        ),
    })

    messages.append({"role": "user", "content": user_content})

    # Call API
    raw_response = _call_api_with_image(
        system_prompt, messages,
        api_key=api_key, model=model,
    )

    # Parse response
    clean_yaml = _extract_yaml(raw_response)

    try:
        raw_dict = yaml.safe_load(clean_yaml)
    except yaml.YAMLError as e:
        raise GenerationError(f"AI produced invalid YAML during refinement: {e}") from e

    try:
        refined_config = parse_layout(raw_dict)
    except Exception as e:
        raise GenerationError(f"Refined output failed validation: {e}") from e

    return refined_config, clean_yaml


def _render_preview_base64(config: LayoutConfig) -> str | None:
    """Render the layout to an in-memory PNG and return as base64.

    Returns None if preview rendering is not available.
    """
    try:
        from promptpage.output.html import render_layout_to_string
    except ImportError:
        return None

    html_content = render_layout_to_string(config, pages=1)

    # Try Playwright for high-quality PNG
    try:
        from promptpage.output.pdf_convert import _playwright_to_png
        with tempfile.NamedTemporaryFile(suffix=".png", delete=False) as f:
            png_path = Path(f.name)
        _playwright_to_png(html_content, png_path, dpi=150)
        png_bytes = png_path.read_bytes()
        png_path.unlink(missing_ok=True)
        return base64.b64encode(png_bytes).decode("ascii")
    except (ImportError, Exception):
        logger.debug("Playwright not available for preview in refinement")

    # Try WeasyPrint as fallback
    try:
        from weasyprint import HTML
        png_buf = io.BytesIO()
        HTML(string=html_content).write_png(png_buf, resolution=150)
        return base64.b64encode(png_buf.getvalue()).decode("ascii")
    except ImportError:
        logger.debug("WeasyPrint not available for preview in refinement")

    return None


def _config_to_yaml(config: LayoutConfig) -> str:
    """Convert a LayoutConfig back to YAML string."""
    data = config.model_dump(by_alias=True, exclude_none=True)
    return yaml.dump(data, default_flow_style=False, sort_keys=False)
