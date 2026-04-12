# Print Production Guide

This guide covers PromptPage features for professional and home printing.

## Bleed

Bleed is extra content area beyond the trim edge. When a design has content (like accent stripes or fills) that runs to the page edge, bleed ensures no white strips appear after trimming.

```bash
promptpage render layouts/daily_planner.yaml -o print.pdf --bleed 3
```

The `--bleed` value (in mm) expands the PDF page size on all four sides. Content renders at the normal position, and the extra area provides a safety margin for the print shop's cutter.

Standard bleed is 3mm for most commercial printers.

## Crop Marks

Crop marks are small lines outside the bleed area that indicate where to trim the page. They're required by most commercial printers.

```bash
promptpage render layouts/daily_planner.yaml -o print.pdf --bleed 3 --crop-marks
```

Crop marks require `--bleed` to be set (they're drawn in the bleed area).

## Registration Marks

Registration marks are crosshair+circle symbols at the midpoint of each edge. They're used to align color separations in multi-color printing.

```bash
promptpage render layouts/daily_planner.yaml -o print.pdf \
  --bleed 3 --crop-marks --registration-marks
```

For most home printing, you don't need registration marks. They're mainly for offset printing.

## Binding

Add a gutter (extra margin) on the binding side for ring-bound, stitched, or perfect-bound notebooks:

### In the YAML layout:

```yaml
page_spec:
  preset: a5_portrait
  binding:
    side: left       # left, right, or top
    gutter_mm: 10
```

### From the CLI:

```bash
promptpage render layouts/ruled.yaml -o notebook.pdf --binding left --gutter 10 --pages 50
```

The gutter shifts the safe area away from the binding edge, ensuring content isn't hidden in the spine.

## Imposition

Imposition rearranges pages for print finishing. PromptPage supports two modes.

### Booklet (Saddle Stitch)

Rearranges pages for folding and stapling at the spine. The output has two source pages side-by-side on each landscape sheet.

```bash
# First render the content
promptpage render layouts/ruled.yaml -o content.pdf --pages 16

# Then impose for booklet
promptpage impose content.pdf -o booklet.pdf --mode booklet
```

Page count is automatically padded to a multiple of 4 with blank pages. Print double-sided, fold in half, and staple at the spine.

### 2-Up

Places two pages side-by-side without reordering. Useful for printing half-letter pages on letter paper or A5 on A4.

```bash
promptpage impose content.pdf -o twopage.pdf --mode 2up
```

Requires `pip install pypdf`.

## Custom Fonts

### Loading Fonts

Register TTF or OTF fonts before rendering:

```bash
# Register all fonts in a directory
promptpage load-fonts /path/to/fonts/
```

This makes fonts available for the current session. The font name (derived from the file) can then be used in layouts:

```yaml
global:
  label_font: "MyCustomFont"

zones:
  primitives:
    - type: label
      text: "Hello"
      font: "MyCustomFont"
```

### Programmatic Font Loading

```python
from promptpage.engine.fonts import register_font, register_font_family

# Single font
name = register_font("/path/to/font.ttf")

# Font family with variants
register_font_family(
    "MyFont",
    regular="/path/to/MyFont-Regular.ttf",
    bold="/path/to/MyFont-Bold.ttf",
    italic="/path/to/MyFont-Italic.ttf",
)
```

### Built-in Fonts

These fonts are always available (from ReportLab):
- **Helvetica** (default)
- **Times-Roman**
- **Courier**

## Notebooks

Notebooks combine multiple layouts into a single PDF with continuous or per-section page numbering.

### Notebook YAML Format

```yaml
notebook:
  name: "Student Notebook"
  sections:
    - layout: cornell_notes     # references layouts/cornell_notes.yaml
      count: 40                 # 40 pages of this layout
      page_number_start: 1      # start numbering at 1

    - layout: graph
      count: 10                 # 10 pages of graph paper
      # page_number_start omitted = continue from previous section
```

### Rendering a Notebook

```bash
promptpage notebook notebooks/student_notebook.yaml -o student.pdf
```

By default, layout files are resolved from the `layouts/` directory. Use `--layouts-dir` to specify a different location:

```bash
promptpage notebook config.yaml -o output.pdf --layouts-dir /path/to/layouts/
```

### Built-in Notebooks

| Notebook | Description |
|----------|-------------|
| `project_planner` | Project canvas, weekly planners, meeting notes, and to-do pages |
| `bullet_journal` | Blank cover, monthly calendars, habit trackers, dot grid, and daily pages |
| `field_notebook` | Ruled and graph paper sections |
| `student_notebook` | Cornell notes with graph paper appendix |

## SVG Export

Export layouts to SVG for editing in Inkscape, Illustrator, or Figma:

```bash
promptpage svg layouts/cornell_notes.yaml -o notes.svg
```

SVG export currently supports a subset of primitives: ruled_lines, dot_grid, graph_grid, separator, border, accent_stripe, fill, and label. Other primitives are skipped.

Only the first page is exported.

## Recommended Print Settings

### Home Printing
- Use `promptpage render` without bleed/crop marks
- Print at 100% scale (no "fit to page")
- For double-sided: check your printer's duplex settings for long-edge or short-edge binding

### Commercial Printing
- Add 3mm bleed: `--bleed 3`
- Add crop marks: `--crop-marks`
- Add registration marks if requested: `--registration-marks`
- Embed fonts (ReportLab embeds by default for standard fonts; custom fonts are embedded when registered)

### Booklet Printing
1. Render content with appropriate page count (multiples of 4 work best)
2. Impose with `--mode booklet`
3. Print double-sided, flipping on the short edge
4. Fold and staple at the center
