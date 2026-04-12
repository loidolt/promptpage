"""YAML config loading with variable substitution and validation."""

from __future__ import annotations

from pathlib import Path
from typing import Any

import yaml

from promptpage.config.schema import LayoutConfig
from promptpage.layout.variables import substitute_variables
from promptpage.specs.page_spec import PageSpec
from promptpage.specs.presets import get_preset


def load_layout(path: Path) -> LayoutConfig:
    """Load and validate a layout YAML file, resolving inheritance."""
    from promptpage.config.inheritance import load_with_inheritance

    raw = load_with_inheritance(path)
    return parse_layout(raw)


def parse_layout(raw: dict[str, Any]) -> LayoutConfig:
    """Parse a raw dict into a validated LayoutConfig."""
    # Collect variables from the global config block
    global_config = raw.get("global", {})
    variables = _extract_variables(global_config)

    # Substitute variables throughout the config
    substituted = substitute_variables(raw, variables)

    return LayoutConfig.model_validate(substituted)


def resolve_page_spec(config: LayoutConfig) -> PageSpec:
    """Resolve a LayoutConfig's page_spec into a concrete PageSpec."""
    psc = config.page_spec

    if psc.preset:
        spec = get_preset(psc.preset)
        # Apply margin overrides if provided
        overrides = {}
        if psc.margin_top is not None:
            overrides["margin_top"] = psc.margin_top
        if psc.margin_bottom is not None:
            overrides["margin_bottom"] = psc.margin_bottom
        if psc.margin_left is not None:
            overrides["margin_left"] = psc.margin_left
        if psc.margin_right is not None:
            overrides["margin_right"] = psc.margin_right

        if overrides:
            spec = PageSpec(
                name=spec.name,
                width=spec.width,
                height=spec.height,
                margin_top=overrides.get("margin_top", spec.margin_top),
                margin_bottom=overrides.get("margin_bottom", spec.margin_bottom),
                margin_left=overrides.get("margin_left", spec.margin_left),
                margin_right=overrides.get("margin_right", spec.margin_right),
            )
    else:
        spec = PageSpec(
            name=config.meta.name or "Custom",
            width=psc.width_mm,
            height=psc.height_mm,
            margin_top=psc.margin_top or 15,
            margin_bottom=psc.margin_bottom or 15,
            margin_left=psc.margin_left or 15,
            margin_right=psc.margin_right or 15,
        )

    # Apply binding gutter
    if psc.binding:
        spec = spec.with_binding(psc.binding.side, psc.binding.gutter_mm)

    return spec


def _extract_variables(global_config: dict[str, Any]) -> dict[str, str]:
    """Extract simple string variables from global config for substitution."""
    variables = {}
    for key, value in global_config.items():
        if isinstance(value, str):
            variables[key] = value
        elif isinstance(value, (int, float)):
            variables[key] = str(value)
    return variables
