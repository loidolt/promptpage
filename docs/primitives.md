# Primitives Reference

PromptPage includes 25 drawing primitives organized into five categories. Each primitive is used inside a zone's `primitives` list:

```yaml
primitives:
  - type: ruled_lines
    spacing_mm: 7
    color: "#D0D0D0"
```

All parameters are optional — defaults are shown below. Colors use hex format (`"#RRGGBB"`). Dimensions are in millimeters unless noted. Font sizes are in points.

Run `promptpage catalog` to see all primitives and their defaults from the command line.

---

## Grids

### ruled_lines

Horizontal ruled lines filling the zone.

| Parameter | Default | Description |
|-----------|---------|-------------|
| `spacing_mm` | 7.0 | Vertical distance between lines |
| `color` | #CCCCCC | Line color |
| `weight` | 0.3 | Line width (points) |
| `style` | solid | `solid` or `dashed` |

### dot_grid

Dot grid pattern filling the zone.

| Parameter | Default | Description |
|-----------|---------|-------------|
| `spacing_mm` | 5.0 | Distance between dots |
| `dot_radius` | 0.3 | Radius of each dot (mm) |
| `color` | #BBBBBB | Dot color |

### graph_grid

Square grid with optional major/minor line distinction.

| Parameter | Default | Description |
|-----------|---------|-------------|
| `spacing_mm` | 5.0 | Distance between grid lines |
| `color` | #CCCCCC | Minor line color |
| `weight` | 0.2 | Minor line width (points) |
| `major_every` | none | Draw major lines every N lines (omit to disable) |
| `major_color` | none | Major line color (defaults to `color`) |
| `major_weight` | 0.5 | Major line width (points) |

### isometric_grid

Triangular/isometric grid with 60-degree angles for 3D sketching.

| Parameter | Default | Description |
|-----------|---------|-------------|
| `spacing_mm` | 5.0 | Distance between grid points |
| `color` | #CCCCCC | Line color |
| `weight` | 0.2 | Line width (points) |

### hex_grid

Hexagonal grid pattern with flat-topped hexagons.

| Parameter | Default | Description |
|-----------|---------|-------------|
| `spacing_mm` | 8.0 | Distance between hex centers |
| `color` | #CCCCCC | Line color |
| `weight` | 0.2 | Line width (points) |

---

## Content

### label

Static text label positioned within a zone.

| Parameter | Default | Description |
|-----------|---------|-------------|
| `text` | (empty) | Text to display |
| `font_size` | 9 | Font size (points) |
| `font` | Helvetica | Font name |
| `color` | #333333 | Text color |
| `align` | left | `left`, `center`, or `right` |
| `position` | top_left | Placement within zone (see positions below) |
| `padding_mm` | none | Internal padding [top, right, bottom, left] |

**Positions:** `top_left`, `top_center`, `top_right`, `center`, `bottom_left`, `bottom_center`, `bottom_right`

### page_number

Page number rendered at the bottom of the zone.

| Parameter | Default | Description |
|-----------|---------|-------------|
| `font_size` | 7 | Font size (points) |
| `color` | #999999 | Text color |
| `align` | center | `left`, `center`, or `right` |
| `format` | {n} | Format string: `{n}` = page number, `{total}` = total pages |
| `font` | Helvetica | Font name |

Note: Typically configured via `global.page_number` rather than as a zone primitive.

### date_field

Date placeholder with underline.

| Parameter | Default | Description |
|-----------|---------|-------------|
| `format` | Date: ____________ | Display text |
| `font_size` | 8 | Font size (points) |
| `color` | #666666 | Text color |
| `position` | top_right | Placement within zone |
| `font` | Helvetica | Font name |

### text_field

Labeled blank field with underline (e.g., "Name: ____").

| Parameter | Default | Description |
|-----------|---------|-------------|
| `label` | (empty) | Label text before the line |
| `width_mm` | 50 | Width of the underline (mm) |
| `underline_color` | #CCCCCC | Underline color |
| `position` | top_left | Placement within zone |
| `font_size` | 8 | Font size (points) |
| `font` | Helvetica | Font name |
| `color` | #666666 | Text color |

---

## Interactive

### checkbox_column

Vertical column of checkboxes along the left edge.

| Parameter | Default | Description |
|-----------|---------|-------------|
| `spacing_mm` | 7.0 | Vertical distance between checkboxes |
| `size_mm` | 3.0 | Width/height of each checkbox |
| `color` | #AAAAAA | Checkbox outline color |
| `shape` | square | `square` or `circle` |
| `count` | none | Max number of checkboxes (omit to fill zone) |

### numbering_column

Auto-numbered labels along the left edge.

| Parameter | Default | Description |
|-----------|---------|-------------|
| `spacing_mm` | 7.0 | Vertical distance between numbers |
| `start` | 1 | Starting number |
| `font_size` | 6 | Font size (points) |
| `color` | #BBBBBB | Text color |
| `font` | Helvetica | Font name |

---

## Structure

### separator

Single line along a zone edge.

| Parameter | Default | Description |
|-----------|---------|-------------|
| `side` | bottom | `top`, `bottom`, `left`, or `right` |
| `weight` | 0.5 | Line width (points) |
| `color` | #999999 | Line color |
| `style` | solid | `solid` or `dashed` |
| `inset_mm` | 0 | Distance to inset from corners |

### border

Full rectangular border around a zone.

| Parameter | Default | Description |
|-----------|---------|-------------|
| `color` | #999999 | Border color |
| `weight` | 0.5 | Line width (points) |
| `radius_mm` | 0 | Corner radius for rounded borders |
| `style` | solid | `solid` or `dashed` |

### accent_stripe

Colored stripe along a zone edge. Often used as a decoration.

| Parameter | Default | Description |
|-----------|---------|-------------|
| `side` | left | `left`, `right`, `top`, or `bottom` |
| `width_mm` | 2.0 | Width of stripe |
| `color` | #3B6B8A | Stripe color |

### fill

Solid background fill for a zone.

| Parameter | Default | Description |
|-----------|---------|-------------|
| `color` | #F5F5F5 | Fill color |
| `opacity` | 1.0 | Opacity from 0.0 to 1.0 |

### columns

Subdivide zone into equal columns with optional separator lines.

| Parameter | Default | Description |
|-----------|---------|-------------|
| `count` | 2 | Number of columns |
| `gutter_mm` | 5.0 | Space between columns |
| `separator_color` | none | Color of separator lines (omit for no separators) |
| `separator_weight` | 0.3 | Separator line width (points) |

### margin_line

Vertical or horizontal margin rule line.

| Parameter | Default | Description |
|-----------|---------|-------------|
| `offset_mm` | 20.0 | Distance from edge |
| `axis` | x | `x` (vertical line) or `y` (horizontal line) |
| `color` | #FFCCCC | Line color |
| `style` | solid | `solid` or `dashed` |
| `weight` | 0.4 | Line width (points) |

---

## Specialty

### music_staff

Standard 5-line music staves.

| Parameter | Default | Description |
|-----------|---------|-------------|
| `staff_spacing_mm` | 2.0 | Distance between staff lines |
| `color` | #CCCCCC | Line color |
| `weight` | 0.3 | Line width (points) |
| `staves_per_zone` | none | Max number of staves (omit to fill zone) |
| `gap_mm` | 10.0 | Space between staves |

### calligraphy_lines

Lettering practice guide lines with baseline, waist, cap, ascender, and descender guides.

| Parameter | Default | Description |
|-----------|---------|-------------|
| `x_height_mm` | 5.0 | X-height (main letter body) |
| `ascender_mm` | 3.0 | Space above x-height |
| `descender_mm` | 3.0 | Space below baseline |
| `color` | #CCCCCC | Guide line color |
| `baseline_color` | none | Baseline color (defaults to `color`) |
| `weight` | 0.3 | Line width (points) |
| `gap_mm` | 5.0 | Space between line blocks |

### time_slots

Vertical time axis with labeled hour markers for schedules.

| Parameter | Default | Description |
|-----------|---------|-------------|
| `start_hour` | 6 | Starting hour (24-hour format) |
| `end_hour` | 22 | Ending hour |
| `interval_min` | 60 | Interval between slots (minutes) |
| `color` | #CCCCCC | Line color |
| `label_color` | #999999 | Label text color |
| `label_format` | {h} | Format: `{h}` = hour, `{hh}` = 2-digit, `{H}` = 12-hour, `{ampm}` = am/pm |
| `font_size` | 6 | Label font size (points) |
| `font` | Helvetica | Font name |
| `weight` | 0.3 | Line width (points) |
| `half_hour_style` | dashed | Style for half-hour dividers (`dashed` or `solid`) |

### habit_row

Row of checkable cells with label for habit tracking.

| Parameter | Default | Description |
|-----------|---------|-------------|
| `label` | (empty) | Row label text |
| `cells` | 7 | Number of cells |
| `cell_shape` | square | `square` or `circle` |
| `cell_size_mm` | 5.0 | Width/height of each cell |
| `color` | #CCCCCC | Cell outline color |
| `label_color` | #666666 | Label text color |
| `font_size` | 7 | Label font size (points) |
| `font` | Helvetica | Font name |
| `spacing_mm` | 1.0 | Space between cells |
| `label_width_mm` | none | Fixed label width (auto-calculated if omitted) |
| `label_underline` | false | Show underline placeholder when label is empty |

### rating_scale

Row of ratable shapes for mood trackers or reviews.

| Parameter | Default | Description |
|-----------|---------|-------------|
| `min_val` | 1 | Minimum rating value |
| `max_val` | 5 | Maximum rating value |
| `shape` | circle | `circle`, `square`, or `star` |
| `size_mm` | 5.0 | Width/height of each shape |
| `color` | #CCCCCC | Shape outline color |
| `label_left` | (empty) | Label text on the left side |
| `label_right` | (empty) | Label text on the right side |
| `label_color` | #999999 | Label text color |
| `font_size` | 6 | Label font size (points) |
| `font` | Helvetica | Font name |
| `spacing_mm` | 2.0 | Space between shapes |

### progress_bar

Segmented progress/completion bar.

| Parameter | Default | Description |
|-----------|---------|-------------|
| `segments` | 10 | Number of segments |
| `color` | #CCCCCC | Segment outline color |
| `empty_color` | #F0F0F0 | Empty segment background |
| `height_mm` | 5.0 | Bar height |
| `spacing_mm` | 1.0 | Space between segments |

### day_number_headers

Row of numbered day columns, typically used above habit tracker grids.

| Parameter | Default | Description |
|-----------|---------|-------------|
| `days` | 31 | Number of day columns |
| `cell_size_mm` | 4.0 | Width/height of each number cell |
| `spacing_mm` | 0.8 | Space between cells |
| `label_width_mm` | 25.0 | Reserved width for row label area |
| `color` | #999999 | Number text color |
| `font_size` | 5 | Font size (points) |
| `font` | Helvetica | Font name |

### watermark_text

Centered, semi-transparent text overlay for watermarks or labels.

| Parameter | Default | Description |
|-----------|---------|-------------|
| `text` | (empty) | Watermark text to display |
| `font_size` | 72 | Font size (points) |
| `color` | #F0F0F0 | Text color |
| `opacity` | 0.3 | Opacity from 0.0 to 1.0 |
