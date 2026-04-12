"""AI layout generation — send prompt to Claude, parse YAML, validate, render."""

from __future__ import annotations

import logging
import re
from pathlib import Path
from typing import Any

import yaml

from promptpage.ai.prompt import build_system_prompt
from promptpage.config.loader import parse_layout, resolve_page_spec
from promptpage.config.schema import LayoutConfig

logger = logging.getLogger(__name__)


class GenerationError(Exception):
    """Raised when AI generation fails."""


def generate_layout(
    description: str,
    *,
    api_key: str | None = None,
    model: str = "claude-sonnet-4-20250514",
    output_yaml: Path | None = None,
    output_html: Path | None = None,
    output_pdf: Path | None = None,
    pages: int = 1,
) -> LayoutConfig:
    """Generate a layout from a natural language description.

    Args:
        description: Natural language description of the desired layout.
        api_key: Anthropic API key. If None, reads from ANTHROPIC_API_KEY env var.
        model: Claude model to use.
        output_yaml: If provided, save the generated YAML to this path.
        output_pdf: If provided, render the layout to this PDF path.
        pages: Number of pages to render (only used if output_pdf is set).

    Returns:
        The validated LayoutConfig.
    """
    # Build the prompt
    system_prompt = build_system_prompt()

    # Call the API
    raw_yaml = _call_api(system_prompt, description, api_key=api_key, model=model)

    # Clean up the response (strip markdown fences if present)
    clean_yaml = _extract_yaml(raw_yaml)

    # Parse and validate
    try:
        raw_dict = yaml.safe_load(clean_yaml)
    except yaml.YAMLError as e:
        raise GenerationError(f"AI produced invalid YAML: {e}") from e

    if not isinstance(raw_dict, dict):
        raise GenerationError(f"Expected YAML dict, got {type(raw_dict).__name__}")

    try:
        config = parse_layout(raw_dict)
    except Exception as e:
        raise GenerationError(f"AI output failed validation: {e}") from e

    # Save YAML if requested
    if output_yaml:
        output_yaml.write_text(clean_yaml)
        logger.info("Saved layout YAML to %s", output_yaml)

    # Render HTML if requested
    if output_html:
        from promptpage.output.html import render_layout
        render_layout(config, output_html, pages=pages)
        logger.info("Rendered %d page(s) to %s", pages, output_html)

    # Render PDF if requested
    if output_pdf:
        from promptpage.output.html import render_layout_to_string
        from promptpage.output.pdf_convert import html_to_pdf
        html_content = render_layout_to_string(config, pages=pages)
        html_to_pdf(html_content, output_pdf)
        logger.info("Rendered %d page(s) to %s", pages, output_pdf)

    return config


def _call_api(
    system_prompt: str,
    user_message: str,
    *,
    api_key: str | None = None,
    model: str = "claude-sonnet-4-20250514",
    max_tokens: int = 4096,
) -> str:
    """Call the Anthropic API and return the text response."""
    try:
        import anthropic
    except ImportError:
        raise GenerationError(
            "The 'anthropic' package is required for AI generation. "
            "Install it with: pip install anthropic"
        )

    client = anthropic.Anthropic(api_key=api_key)

    message = client.messages.create(
        model=model,
        max_tokens=max_tokens,
        system=system_prompt,
        messages=[
            {"role": "user", "content": user_message}
        ],
    )

    # Extract text from response
    text_blocks = [block.text for block in message.content if block.type == "text"]
    if not text_blocks:
        raise GenerationError("API returned no text content")

    return "\n".join(text_blocks)


def _call_api_with_image(
    system_prompt: str,
    messages: list[dict[str, Any]],
    *,
    api_key: str | None = None,
    model: str = "claude-sonnet-4-20250514",
    max_tokens: int = 4096,
) -> str:
    """Call the Anthropic API with multi-turn messages (supports images)."""
    try:
        import anthropic
    except ImportError:
        raise GenerationError(
            "The 'anthropic' package is required for AI generation. "
            "Install it with: pip install anthropic"
        )

    client = anthropic.Anthropic(api_key=api_key)

    message = client.messages.create(
        model=model,
        max_tokens=max_tokens,
        system=system_prompt,
        messages=messages,
    )

    text_blocks = [block.text for block in message.content if block.type == "text"]
    if not text_blocks:
        raise GenerationError("API returned no text content")

    return "\n".join(text_blocks)


def _extract_yaml(text: str) -> str:
    """Extract YAML from AI response, stripping markdown fences if present."""
    # Try to find YAML within code fences
    fence_pattern = re.compile(r"```(?:yaml|yml)?\s*\n(.*?)```", re.DOTALL)
    match = fence_pattern.search(text)
    if match:
        return match.group(1).strip()

    # If no fences, assume the entire response is YAML
    # Strip any leading/trailing whitespace or non-YAML text
    text = text.strip()

    # If it starts with a common YAML key, it's probably raw YAML
    if text.startswith(("meta:", "page_spec:", "zones:", "global:")):
        return text

    # Try to find the start of YAML content
    for key in ("meta:", "page_spec:", "zones:"):
        idx = text.find(key)
        if idx != -1:
            return text[idx:].strip()

    # Last resort: return as-is
    return text
