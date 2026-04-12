"""Tests for AI generation module — tests everything except actual API calls."""

from pathlib import Path

import pytest
import yaml

from promptpage.ai.generate import GenerationError, _extract_yaml
from promptpage.ai.prompt import build_system_prompt
from promptpage.config.loader import parse_layout


class TestPromptBuilder:
    def test_system_prompt_contains_primitives(self):
        prompt = build_system_prompt()
        assert "ruled_lines" in prompt
        assert "dot_grid" in prompt
        assert "graph_grid" in prompt
        assert "checkbox_column" in prompt
        assert "time_slots" in prompt
        assert "music_staff" in prompt

    def test_system_prompt_contains_presets(self):
        prompt = build_system_prompt()
        assert "a5_portrait" in prompt
        assert "a4_portrait" in prompt
        assert "letter_portrait" in prompt

    def test_system_prompt_contains_zone_grammar(self):
        prompt = build_system_prompt()
        assert "split: horizontal" in prompt
        assert "split: vertical" in prompt
        assert "equal:" in prompt
        assert "ratio:" in prompt

    def test_system_prompt_contains_examples(self):
        prompt = build_system_prompt()
        assert "Cornell Notes" in prompt
        assert "Daily Planner" in prompt

    def test_system_prompt_contains_output_rules(self):
        prompt = build_system_prompt()
        assert "Output ONLY valid YAML" in prompt

    def test_system_prompt_not_empty(self):
        prompt = build_system_prompt()
        assert len(prompt) > 1000  # should be substantial


class TestYamlExtraction:
    def test_extract_from_fenced_yaml(self):
        text = '''Here is the layout:

```yaml
meta:
  name: "Test"
page_spec:
  preset: a5_portrait
zones:
  primitives: []
```

Hope this helps!'''
        result = _extract_yaml(text)
        assert result.startswith("meta:")
        assert "Hope this helps" not in result

    def test_extract_from_fenced_no_language(self):
        text = '''```
meta:
  name: "Test"
```'''
        result = _extract_yaml(text)
        assert "meta:" in result

    def test_extract_raw_yaml(self):
        text = '''meta:
  name: "Test"
page_spec:
  preset: a5_portrait
zones:
  primitives: []'''
        result = _extract_yaml(text)
        assert result == text

    def test_extract_with_leading_text(self):
        text = '''Sure! Here is your layout:
meta:
  name: "Test"
page_spec:
  preset: a5_portrait
zones:
  primitives: []'''
        result = _extract_yaml(text)
        assert result.startswith("meta:")


class TestValidationPipeline:
    """Test that valid AI-like output parses correctly through the pipeline."""

    def test_simple_layout_validates(self):
        yaml_str = """
meta:
  name: "AI Generated"
  description: "Test layout"
  tags: [test]
page_spec:
  preset: a5_portrait
global:
  line_color: "#D0D0D0"
zones:
  primitives:
    - type: ruled_lines
      spacing_mm: 7
      color: "{line_color}"
"""
        raw = yaml.safe_load(yaml_str)
        config = parse_layout(raw)
        assert config.meta.name == "AI Generated"

    def test_complex_layout_validates(self):
        yaml_str = """
meta:
  name: "Complex AI Layout"
  description: "Multi-zone layout"
  tags: [test, complex]
page_spec:
  preset: a5_portrait
global:
  accent_color: "#336699"
  line_color: "#CCCCCC"
zones:
  split: horizontal
  at: "20%"
  children:
    header:
      primitives:
        - type: label
          text: "My Page"
          font_size: 12
          color: "{accent_color}"
    body:
      split: vertical
      at: "50%"
      children:
        left:
          primitives:
            - type: dot_grid
              spacing_mm: 5
              color: "{line_color}"
        right:
          primitives:
            - type: ruled_lines
              spacing_mm: 7
              color: "{line_color}"
"""
        raw = yaml.safe_load(yaml_str)
        config = parse_layout(raw)
        assert config.zones["split"] == "horizontal"

    def test_invalid_yaml_raises(self):
        with pytest.raises(Exception):
            raw = yaml.safe_load("not: valid: yaml: [[[")

    def test_missing_page_spec_raises(self):
        raw = {"zones": {"primitives": []}}
        with pytest.raises(Exception):
            parse_layout(raw)

    def test_layout_with_all_phase2_primitives(self):
        """Verify a layout using Phase 2 primitives validates."""
        yaml_str = """
meta:
  name: "Full Primitive Test"
page_spec:
  preset: a5_portrait
zones:
  split: horizontal
  equal: 3
  children:
    music:
      primitives:
        - type: music_staff
          staff_spacing_mm: 2
          gap_mm: 10
    habits:
      primitives:
        - type: habit_row
          label: "Exercise"
          cells: 7
          cell_shape: circle
    progress:
      primitives:
        - type: progress_bar
          segments: 10
          height_mm: 5
"""
        raw = yaml.safe_load(yaml_str)
        config = parse_layout(raw)
        assert len(config.zones["children"]) == 3


class TestGenerationErrorHandling:
    def test_generation_error_is_exception(self):
        err = GenerationError("test error")
        assert str(err) == "test error"
        assert isinstance(err, Exception)
