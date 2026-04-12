"""Layout inheritance — base layout + overrides for derived layouts."""

from __future__ import annotations

import copy
from pathlib import Path
from typing import Any

import yaml


def load_with_inheritance(path: Path) -> dict[str, Any]:
    """Load a layout YAML, resolving any `extends` base layout.

    If the YAML has an `extends` key pointing to another layout file,
    the base layout is loaded first and the current file's values are
    deep-merged on top.

    Example:
        extends: ../layouts/daily_planner.yaml
        meta:
          name: "My Custom Planner"
        global:
          accent_color: "#FF0000"
    """
    raw = yaml.safe_load(path.read_text())
    if not isinstance(raw, dict):
        return raw

    extends = raw.pop("extends", None)
    if extends is None:
        return raw

    # Resolve relative path from the current file's directory
    base_path = (path.parent / extends).resolve()
    if not base_path.exists():
        raise FileNotFoundError(
            f"Base layout not found: {extends} (resolved to {base_path})"
        )

    # Recursively load base (it might also extend something)
    base = load_with_inheritance(base_path)

    # Deep merge: current overrides base
    return deep_merge(base, raw)


def deep_merge(base: dict, override: dict) -> dict:
    """Deep merge two dicts. Override values take precedence.

    - Dicts are merged recursively.
    - Lists are replaced (not appended).
    - Scalar values are replaced.
    """
    result = copy.deepcopy(base)

    for key, value in override.items():
        if (
            key in result
            and isinstance(result[key], dict)
            and isinstance(value, dict)
        ):
            result[key] = deep_merge(result[key], value)
        else:
            result[key] = copy.deepcopy(value)

    return result
