# PromptPage

A Python engine that generates printable notebook page templates from YAML configuration files. Define your layout with a declarative zone system, choose from 25 drawing primitives, and render to PDF, SVG, or PNG. Optionally use AI to generate layouts from natural language descriptions.

## Features

- **25 Drawing Primitives** -- ruled lines, dot grids, graph paper, isometric/hex grids, music staves, calligraphy guides, time slots, habit trackers, checkboxes, and more
- **Recursive Zone System** -- split pages horizontally or vertically using percentages, fixed mm, equal parts, or ratios
- **YAML Configuration** -- declarative layouts with variable substitution, inheritance, and conditional zones
- **AI Generation** -- describe a layout in plain English and let Claude generate the YAML (requires Anthropic API key)
- **Print Production** -- bleed areas, crop marks, registration marks, booklet imposition
- **Multiple Output Formats** -- PDF, SVG, PNG preview
- **Notebook Assembly** -- combine multiple layouts into multi-section notebooks with automatic page numbering
- **Custom Fonts** -- load any TTF/OTF font for use in layouts
- **11 Page Presets** -- A4, A5, US Letter, Half Letter, B5, B6, Pocket, Traveler's, and more

## Quick Start

```bash
# Install
pip install -e .

# Render a layout to PDF
promptpage render layouts/daily_planner.yaml -o planner.pdf --pages 5

# Quick PNG preview
promptpage preview layouts/cornell_notes.yaml -o preview.png

# List all available primitives
promptpage catalog

# Validate a layout without rendering
promptpage validate layouts/todo.yaml
```

For AI generation and PNG preview, install optional dependencies:

```bash
pip install -e ".[ai,preview]"

# Generate a layout from a description
export ANTHROPIC_API_KEY=your-key
promptpage generate "A5 weekly meal planner with grocery list sidebar" -o meal_planner.yaml --pdf meal_planner.pdf
```

## CLI Reference

| Command | Description |
|---------|-------------|
| `render` | Render a layout YAML to PDF. Options: `--pages`, `--bleed`, `--crop-marks`, `--registration-marks`, `--binding`, `--gutter` |
| `preview` | Render first page to PNG. Options: `--dpi` (default 150) |
| `validate` | Check a layout YAML for errors without rendering |
| `catalog` | List all drawing primitives with their parameters |
| `notebook` | Assemble multi-section notebook from config. Options: `-o`, `--layouts-dir` |
| `generate` | AI-generate a layout from natural language. Options: `--pdf`, `--model` |
| `refine` | Refine an existing layout with feedback. Options: `--pdf`, `--no-preview` |
| `svg` | Export layout to SVG (first page only) |
| `impose` | Reorder PDF pages for booklet or 2-up printing. Options: `--mode booklet\|2up` |
| `load-fonts` | Register all TTF/OTF fonts from a directory |

## Layout Format

Layouts are YAML files with four main sections:

```yaml
meta:
  name: "My Layout"
  description: "What this layout is for"
  tags: [planner, daily]

page_spec:
  preset: a5_portrait    # or custom: width_mm / height_mm

global:
  accent_color: "#3B6B8A"
  line_color: "#D4D4D4"

zones:
  split: horizontal
  at: "15%"
  children:
    header:
      primitives:
        - type: label
          text: "Daily Planner"
          font_size: 14
          color: "{accent_color}"
    body:
      primitives:
        - type: ruled_lines
          spacing_mm: 7
          color: "{line_color}"
```

### Zone Splits

Zones can be split recursively using four modes:

| Mode | Example | Result |
|------|---------|--------|
| Percentage | `split: horizontal`, `at: "60%"` | Two children at 60/40 split |
| Fixed mm | `split: vertical`, `at_mm: 30` | Two children, first is 30mm wide |
| Equal | `split: horizontal`, `equal: 4` | Four equal-height children |
| Ratio | `split: vertical`, `ratio: [2, 3, 1]` | Three children proportional to weights |

### Variable Substitution

Any string value in `global` can be referenced with `{variable_name}` anywhere in the layout:

```yaml
global:
  accent_color: "#E74C3C"

zones:
  primitives:
    - type: accent_stripe
      color: "{accent_color}"
```

### Layout Inheritance

Extend a base layout and override specific values:

```yaml
extends: ruled.yaml

meta:
  name: "Custom Ruled"

global:
  line_color: "#FF0000"
# Inherits everything else from ruled.yaml
```

### Conditional Zones

Show zones only on specific pages:

```yaml
header:
  only: "first"       # first, last, odd, even, not_first, not_last
  primitives:
    - type: label
      text: "Cover Page"
```

## Page Presets

| Preset | Size (mm) | Margins (mm) |
|--------|-----------|--------------|
| `a4_portrait` | 210 x 297 | 20 all sides |
| `a4_landscape` | 297 x 210 | 15 top/bottom, 20 left/right |
| `a5_portrait` | 148 x 210 | 15 all sides |
| `a5_landscape` | 210 x 148 | 12 top/bottom, 15 left/right |
| `letter_portrait` | 215.9 x 279.4 | 19 all sides |
| `half_letter` | 139.7 x 215.9 | 12 all sides |
| `b5_portrait` | 176 x 250 | 15 all sides |
| `b6_portrait` | 125 x 176 | 10 all sides |
| `pocket` | 89 x 140 | 8 all sides |
| `travelers_regular` | 110 x 210 | 10 all sides |
| `travelers_passport` | 89 x 124 | 8 all sides |

## Built-in Layouts

| Layout | Description |
|--------|-------------|
| `blank` | Completely blank page |
| `ruled` | Simple ruled notebook page |
| `dot_grid` | Dot grid notebook page |
| `graph` | Square grid graph paper with major lines |
| `daily_planner` | Time-blocked daily page with priorities, tasks, and notes |
| `weekly_planner` | Week-at-a-glance planner with 7 days and notes |
| `monthly_calendar` | Monthly calendar grid with notes area |
| `cornell_notes` | Cornell note-taking format with cue column and summary |
| `meeting_notes` | Structured meeting notes with agenda, attendees, action items |
| `todo` | Prioritized to-do list with categories |
| `habit_tracker` | Monthly habit tracking grid with 31-day columns |
| `mood_tracker` | Daily mood tracking with rating scales and notes |
| `budget_tracker` | Income and expense tracking with categories |
| `gratitude_journal` | Daily gratitude prompts with reflection space |
| `travel_journal` | Travel journal page with location, highlights, and sketch area |
| `reading_log` | Book reading tracker with rating and notes |
| `recipe_card` | Recipe card with ingredients and instructions |
| `project_canvas` | One-page project planning canvas with structured sections |
| `storyboard` | 6-panel storyboard with notes area under each frame |
| `music_staff` | Standard music manuscript paper with staves |
| `workout_log` | Exercise tracking with sets, reps, and notes |

## Notebooks

Combine multiple layouts into a single PDF:

```yaml
notebook:
  name: "Student Notebook"
  sections:
    - layout: cornell_notes
      count: 40
      page_number_start: 1
    - layout: graph
      count: 10
```

```bash
promptpage notebook notebooks/student_notebook.yaml -o student.pdf
```

Four built-in notebook configs are included: `project_planner`, `bullet_journal`, `field_notebook`, and `student_notebook`.

## Print Production

```bash
# Add 3mm bleed with crop marks
promptpage render layouts/ruled.yaml -o print_ready.pdf --bleed 3 --crop-marks --registration-marks

# Impose for saddle-stitch booklet
promptpage impose print_ready.pdf -o booklet.pdf --mode booklet

# 2-up printing (two pages per sheet)
promptpage impose print_ready.pdf -o twopage.pdf --mode 2up
```

## AI Generation

Generate layouts from natural language (requires `pip install -e ".[ai]"` and an Anthropic API key):

```bash
# Generate a new layout
promptpage generate "A5 weekly meal planner with grocery list sidebar" -o meal_planner.yaml --pdf preview.pdf

# Refine an existing layout with feedback
promptpage refine meal_planner.yaml "make the grocery list wider and add a notes section" --pdf refined.pdf
```

The AI system understands the full primitive catalog, zone grammar, and page presets. It generates valid YAML that passes schema validation.

## Custom Fonts

```bash
# Register all fonts in a directory
promptpage load-fonts /path/to/fonts/

# Then use in your layout YAML
# font: "MyCustomFont"
```

Supports TTF and OTF formats.

## Development

```bash
# Install with dev dependencies
pip install -e ".[dev]"

# Run tests
pytest tests/ -v

# Project structure
src/promptpage/
  specs/          # PageSpec, Rect, presets, validation
  engine/         # DrawingEngine, primitive registry, fonts
    primitives/   # grids, structure, content, interactive, specialty
  layout/         # Zone resolver, composer, variable substitution
  config/         # Pydantic schema, YAML loader, inheritance
  output/         # PDF, SVG, PNG, print production, imposition
  notebook/       # Multi-section builder, page numbering
  ai/             # System prompt, generation pipeline, refinement
  cli.py          # Click CLI (10 commands)
```

## License

MIT
