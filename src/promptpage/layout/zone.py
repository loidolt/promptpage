"""Zone tree — recursive subdivision of the page safe area into named rectangles."""

from __future__ import annotations

from typing import Any

from promptpage.specs.page_spec import Rect

MIN_ZONE_MM = 5.0  # minimum zone dimension


def resolve_zones(
    zone_config: dict[str, Any],
    available: Rect,
    *,
    page_num: int = 1,
    total_pages: int = 1,
) -> list[tuple[str, Rect, list[dict]]]:
    """Walk a zone tree config and return a flat list of (name, rect, primitives).

    The zone config format matches the user-facing YAML:
        - A leaf zone has a "primitives" key (list of primitive dicts).
        - A split zone has "split" (horizontal/vertical), a split spec
          (at/at_mm/equal/ratio), and "children" (dict of name→zone).

    Conditional zones: if a zone has an "only" key, it is only included
    when the condition matches:
        - "odd": only on odd-numbered pages
        - "even": only on even-numbered pages
        - "first": only on the first page
        - "last": only on the last page
    """
    return _resolve(zone_config, available, "root", page_num, total_pages)


def _resolve(
    node: dict, rect: Rect, default_name: str,
    page_num: int = 1, total_pages: int = 1,
) -> list[tuple[str, Rect, list[dict]]]:
    # Check conditional "only" filter
    only = node.get("only")
    if only and not _check_condition(only, page_num, total_pages):
        return []

    split_dir = node.get("split")

    if split_dir is None:
        # Leaf zone — apply padding and return primitives
        primitives = node.get("primitives", [])
        padding = node.get("padding_mm")
        if padding is not None:
            if isinstance(padding, (int, float)):
                rect = rect.inset(padding, padding, padding, padding)
            elif isinstance(padding, list):
                p = _normalize_padding(padding)
                rect = rect.inset(*p)
        return [(default_name, rect, primitives)]

    # Split zone — compute child rects and recurse
    children = node.get("children", {})
    if not children:
        return []

    child_names, child_nodes = _extract_children(children)
    child_rects = _compute_splits(split_dir, node, rect, len(child_names))

    results = []
    for name, child_node, child_rect in zip(child_names, child_nodes, child_rects):
        results.extend(_resolve(child_node, child_rect, name, page_num, total_pages))
    return results


def _check_condition(only: str, page_num: int, total_pages: int) -> bool:
    """Check if a page condition matches."""
    only = only.lower().strip()
    if only == "odd":
        return page_num % 2 == 1
    elif only == "even":
        return page_num % 2 == 0
    elif only == "first":
        return page_num == 1
    elif only == "last":
        return page_num == total_pages
    elif only == "not_first":
        return page_num != 1
    elif only == "not_last":
        return page_num != total_pages
    return True  # unknown condition — include by default


def _extract_children(children) -> tuple[list[str], list[dict]]:
    """Handle both dict-style and list-style children."""
    if isinstance(children, dict):
        return list(children.keys()), list(children.values())
    elif isinstance(children, list):
        # List of dicts — use index or "name" key as name
        names = []
        nodes = []
        for i, child in enumerate(children):
            if isinstance(child, dict):
                name = child.get("name", f"zone_{i}")
                names.append(name)
                nodes.append(child)
        return names, nodes
    return [], []


def _compute_splits(
    direction: str, node: dict, rect: Rect, child_count: int,
) -> list[Rect]:
    """Compute child rectangles from split spec."""
    at = node.get("at")
    at_mm = node.get("at_mm")
    equal = node.get("equal")
    ratio = node.get("ratio")

    if at is not None:
        return _percentage_split(direction, rect, at)
    elif at_mm is not None:
        return _mm_split(direction, rect, at_mm)
    elif equal is not None:
        return _equal_split(direction, rect, equal)
    elif ratio is not None:
        return _ratio_split(direction, rect, ratio)
    else:
        # Default: equal split among children
        return _equal_split(direction, rect, child_count)


def _percentage_split(direction: str, rect: Rect, pct: float) -> list[Rect]:
    """Split at a percentage. Always produces 2 children."""
    # Handle string like "75%" or plain number
    if isinstance(pct, str):
        pct = float(pct.rstrip("%"))

    if direction == "horizontal":
        offset = rect.height * pct / 100.0
        return list(rect.split_horizontal(offset))
    else:
        offset = rect.width * pct / 100.0
        return list(rect.split_vertical(offset))


def _mm_split(direction: str, rect: Rect, mm: float) -> list[Rect]:
    """Split at a fixed mm offset. Always produces 2 children."""
    if direction == "horizontal":
        return list(rect.split_horizontal(mm))
    else:
        return list(rect.split_vertical(mm))


def _equal_split(direction: str, rect: Rect, n: int) -> list[Rect]:
    """Split into N equal parts."""
    results = []
    if direction == "horizontal":
        h = rect.height / n
        for i in range(n):
            results.append(Rect(rect.x, rect.y + i * h, rect.width, h))
    else:
        w = rect.width / n
        for i in range(n):
            results.append(Rect(rect.x + i * w, rect.y, w, rect.height))
    return results


def _ratio_split(direction: str, rect: Rect, ratio: list[int]) -> list[Rect]:
    """Split proportionally by ratio (e.g., [1, 1, 2])."""
    total = sum(ratio)
    results = []
    if direction == "horizontal":
        offset = rect.y
        for r in ratio:
            h = rect.height * r / total
            results.append(Rect(rect.x, offset, rect.width, h))
            offset += h
    else:
        offset = rect.x
        for r in ratio:
            w = rect.width * r / total
            results.append(Rect(offset, rect.y, w, rect.height))
            offset += w
    return results


def _normalize_padding(pad: list) -> tuple[float, float, float, float]:
    """Normalize padding list to (top, right, bottom, left)."""
    if len(pad) == 1:
        return (pad[0], pad[0], pad[0], pad[0])
    elif len(pad) == 2:
        return (pad[0], pad[1], pad[0], pad[1])
    elif len(pad) == 3:
        return (pad[0], pad[1], pad[2], pad[1])
    elif len(pad) >= 4:
        return (pad[0], pad[1], pad[2], pad[3])
    return (0, 0, 0, 0)
