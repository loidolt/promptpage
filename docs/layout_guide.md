# Layout Guide

This guide covers the YAML format for defining PromptPage layouts.

## File Structure

A layout YAML file has four top-level sections:

```yaml
meta:          # Name, description, tags
page_spec:     # Page size and margins
global:        # Shared variables (colors, fonts)
decorations:   # Full-page decorative elements (optional)
zones:         # Content layout tree
```

An optional `extends:` key enables layout inheritance.

## Meta

```yaml
meta:
  name: "Daily Planner"
  description: "Time-blocked daily page with priorities and notes"
  tags: [planner, daily, productivity]
  author: "Your Name"
```

All fields are optional. They're used for organization and by the AI generation system.

## Page Spec

### Using a Preset

```yaml
page_spec:
  preset: a5_portrait
```

Available presets:

| Preset | Size (mm) | Margins (mm) |
|--------|-----------|--------------|
| `a4_portrait` | 210 x 297 | 20 all sides |
| `a4_landscape` | 297 x 210 | 15 TB, 20 LR |
| `a5_portrait` | 148 x 210 | 15 all sides |
| `a5_landscape` | 210 x 148 | 12 TB, 15 LR |
| `letter_portrait` | 215.9 x 279.4 | 19 all sides |
| `half_letter` | 139.7 x 215.9 | 12 all sides |
| `b5_portrait` | 176 x 250 | 15 all sides |
| `b6_portrait` | 125 x 176 | 10 all sides |
| `pocket` | 89 x 140 | 8 all sides |
| `travelers_regular` | 110 x 210 | 10 all sides |
| `travelers_passport` | 89 x 124 | 8 all sides |

### Custom Dimensions

```yaml
page_spec:
  width_mm: 100
  height_mm: 200
  margin_top: 10
  margin_bottom: 10
  margin_left: 12
  margin_right: 12
```

### Binding

Add a gutter for ring-bound or stitched notebooks:

```yaml
page_spec:
  preset: a5_portrait
  binding:
    side: left       # left, right, or top
    gutter_mm: 10    # extra margin on binding side
```

## Global Variables

The `global` section defines shared values that can be referenced anywhere using `{variable_name}`:

```yaml
global:
  accent_color: "#3B6B8A"
  line_color: "#D4D4D4"
  label_color: "#888888"
  label_font: "Helvetica"
  label_font_size: 7
```

Any string or numeric value becomes a substitution variable. References use curly braces:

```yaml
primitives:
  - type: accent_stripe
    color: "{accent_color}"    # resolves to "#3B6B8A"
  - type: ruled_lines
    color: "{line_color}"      # resolves to "#D4D4D4"
```

Unknown variables are left as-is (no error).

### Page Numbers

```yaml
global:
  page_number:
    enabled: true
    format: "{n}"           # {n} = page number, {total} = total pages
    font_size: 7
    color: "#BBBBBB"
    align: center           # left, center, right
    font: "Helvetica"
```

## Decorations

Decorations are drawn on the full page (within the safe area) before zones render. They're useful for accent stripes, borders, or background fills:

```yaml
decorations:
  - type: accent_stripe
    side: top
    width_mm: 2
    color: "{accent_color}"
  - type: border
    color: "#CCCCCC"
    weight: 0.3
```

Any drawing primitive can be used as a decoration.

## Zones

Zones are the core layout system. A zone is either a **leaf** (draws primitives) or a **split** (subdivides into children).

### Leaf Zone

A zone with `primitives` draws content:

```yaml
zones:
  primitives:
    - type: ruled_lines
      spacing_mm: 7
      color: "#D0D0D0"
    - type: label
      text: "Notes"
      font_size: 8
```

Multiple primitives render in order within the same rectangle.

### Split Zone

A zone with `split` subdivides space:

```yaml
zones:
  split: horizontal       # or vertical
  at: "60%"               # split method (see below)
  children:
    top:                   # child name (arbitrary)
      primitives: [...]
    bottom:
      primitives: [...]
```

- `horizontal` splits height (top/bottom)
- `vertical` splits width (left/right)

### Split Methods

Four ways to divide space:

**Percentage** — two children at a percentage split:
```yaml
split: horizontal
at: "60%"             # 60% top, 40% bottom
```

**Fixed mm** — two children at a fixed offset:
```yaml
split: vertical
at_mm: 30             # first child is 30mm wide, second gets the rest
```

**Equal** — N equal-sized children:
```yaml
split: horizontal
equal: 4              # four equal-height rows
```

**Ratio** — proportional split:
```yaml
split: vertical
ratio: [2, 3, 1]      # three columns in 2:3:1 ratio
```

### Nesting

Splits can be nested to any depth:

```yaml
zones:
  split: horizontal
  at: "15%"
  children:
    header:
      primitives:
        - type: label
          text: "Daily Planner"
          font_size: 14
    body:
      split: vertical
      at: "60%"
      children:
        schedule:
          primitives:
            - type: time_slots
              start_hour: 8
              end_hour: 18
        sidebar:
          split: horizontal
          ratio: [1, 1, 2]
          children:
            priorities:
              primitives:
                - type: label
                  text: "TOP 3"
            tasks:
              primitives:
                - type: checkbox_column
            notes:
              primitives:
                - type: dot_grid
```

### Padding

Add internal padding to any leaf zone:

```yaml
zones:
  padding_mm: [2, 4, 2, 4]     # [top, right, bottom, left]
  primitives: [...]
```

Padding can be specified as:
- Single value: `padding_mm: 5` — all sides
- Two values: `padding_mm: [5, 10]` — vertical, horizontal
- Three values: `padding_mm: [5, 10, 8]` — top, horizontal, bottom
- Four values: `padding_mm: [5, 10, 8, 10]` — top, right, bottom, left

## Conditional Zones

Show zones only on specific pages using `only:`:

```yaml
children:
  cover:
    only: "first"
    primitives:
      - type: label
        text: "Cover Page"
        font_size: 24
  content:
    primitives:
      - type: ruled_lines
```

Available conditions:

| Condition | Pages shown |
|-----------|-------------|
| `odd` | 1, 3, 5, ... |
| `even` | 2, 4, 6, ... |
| `first` | Page 1 only |
| `last` | Last page only |
| `not_first` | All except page 1 |
| `not_last` | All except last page |

Conditions are case-insensitive. When a zone's condition doesn't match, it and all its children are skipped.

## Layout Inheritance

Extend a base layout and override specific values:

```yaml
extends: ruled.yaml

meta:
  name: "Custom Ruled"

global:
  line_color: "#FF0000"
```

The child layout inherits everything from the base, with overrides applied via deep merge:

- **Dicts** are merged recursively
- **Lists** are replaced entirely (not appended)
- **Scalars** are replaced
- The `extends` path is relative to the current file's directory
- Inheritance can be chained (base extends another base)

## Full Example

```yaml
meta:
  name: "Cornell Notes"
  description: "Cornell note-taking format"
  tags: [notes, study, cornell]

page_spec:
  preset: a5_portrait

global:
  accent_color: "#2C5F8A"
  line_color: "#D0D0D0"
  label_color: "#999999"
  page_number:
    enabled: true
    format: "{n}"
    align: center

decorations:
  - type: accent_stripe
    side: top
    width_mm: 1.5
    color: "{accent_color}"

zones:
  split: horizontal
  at: "8%"
  children:
    header:
      split: vertical
      at: "70%"
      children:
        topic:
          padding_mm: [2, 0, 0, 0]
          primitives:
            - type: text_field
              label: "Topic:"
              width_mm: 70
              font_size: 10
              color: "#333333"
        date:
          primitives:
            - type: date_field
              format: "Date: ____________"
              font_size: 8
              position: top_right

    body:
      split: horizontal
      at: "80%"
      children:
        main:
          split: vertical
          at: "30%"
          children:
            cues:
              primitives:
                - type: label
                  text: "Cues / Questions"
                  font_size: 7
                  color: "{label_color}"
                - type: ruled_lines
                  spacing_mm: 8
                  color: "{line_color}"
                - type: separator
                  side: right
                  weight: 0.4
                  color: "{accent_color}"
            notes:
              primitives:
                - type: label
                  text: "Notes"
                  font_size: 7
                  color: "{label_color}"
                - type: ruled_lines
                  spacing_mm: 7
                  color: "{line_color}"

        summary:
          primitives:
            - type: separator
              side: top
              weight: 0.5
              color: "{accent_color}"
            - type: label
              text: "Summary"
              font_size: 7
              color: "{label_color}"
            - type: ruled_lines
              spacing_mm: 8
              color: "{line_color}"
```
