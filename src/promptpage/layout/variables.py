"""Global variable substitution for layout configs."""

from __future__ import annotations

import re
from typing import Any

_VAR_PATTERN = re.compile(r"\{(\w+)\}")


def substitute_variables(obj: Any, variables: dict[str, str]) -> Any:
    """Recursively replace {var_name} patterns in all string values."""
    if isinstance(obj, str):
        def replacer(match: re.Match) -> str:
            key = match.group(1)
            return variables.get(key, match.group(0))
        return _VAR_PATTERN.sub(replacer, obj)
    elif isinstance(obj, dict):
        return {k: substitute_variables(v, variables) for k, v in obj.items()}
    elif isinstance(obj, list):
        return [substitute_variables(item, variables) for item in obj]
    return obj
