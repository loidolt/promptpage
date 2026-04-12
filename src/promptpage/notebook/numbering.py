"""Page numbering across notebook sections."""

from __future__ import annotations


class PageNumberer:
    """Tracks page numbers across multiple sections."""

    def __init__(self, start: int = 1) -> None:
        self._current = start
        self._total: int | None = None

    @property
    def current(self) -> int:
        return self._current

    @property
    def total(self) -> int | None:
        return self._total

    def set_total(self, total: int) -> None:
        self._total = total

    def advance(self) -> int:
        """Advance and return the new page number."""
        self._current += 1
        return self._current

    def set_start(self, start: int) -> None:
        self._current = start
