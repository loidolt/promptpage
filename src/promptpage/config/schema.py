"""Pydantic models for layout YAML validation."""

from __future__ import annotations

from typing import Any, Literal

from pydantic import BaseModel, Field, model_validator


class BindingConfig(BaseModel):
    side: Literal["left", "right", "top"] = "left"
    gutter_mm: float = 0


class PageSpecConfig(BaseModel):
    """Page size configuration — either a preset name or custom dimensions."""

    preset: str | None = None
    width_mm: float | None = None
    height_mm: float | None = None
    margin_top: float | None = None
    margin_bottom: float | None = None
    margin_left: float | None = None
    margin_right: float | None = None
    binding: BindingConfig | None = None

    @model_validator(mode="after")
    def preset_or_custom(self) -> PageSpecConfig:
        if self.preset is None and (self.width_mm is None or self.height_mm is None):
            raise ValueError("Either 'preset' or both 'width_mm' and 'height_mm' must be set")
        return self


class PageNumberConfig(BaseModel):
    enabled: bool = False
    format: str = "{n}"
    font_size: float = 7
    color: str = "#999999"
    align: str = "center"
    font: str = "Helvetica"


class GlobalConfig(BaseModel):
    """Global style variables and page-level settings."""

    accent_color: str = "#333333"
    line_color: str = "#CCCCCC"
    label_color: str = "#666666"
    label_font: str = "Helvetica"
    label_font_size: float = 7
    page_number: PageNumberConfig = Field(default_factory=PageNumberConfig)


class MetaConfig(BaseModel):
    name: str = ""
    description: str = ""
    tags: list[str] = Field(default_factory=list)
    author: str = ""


class LayoutConfig(BaseModel):
    """Top-level layout configuration."""

    meta: MetaConfig = Field(default_factory=MetaConfig)
    page_spec: PageSpecConfig
    global_config: GlobalConfig = Field(default_factory=GlobalConfig, alias="global")
    decorations: list[dict[str, Any]] = Field(default_factory=list)
    zones: dict[str, Any]

    model_config = {"populate_by_name": True}


class SectionConfig(BaseModel):
    layout: str
    count: int = 1
    page_number_start: int | None = None


class NotebookConfig(BaseModel):
    """Multi-page notebook configuration."""

    notebook: dict[str, Any]  # contains name, page_spec, sections
