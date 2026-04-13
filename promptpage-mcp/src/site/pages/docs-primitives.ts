/** Primitives Reference docs page. */

import { wrapPage } from "../layout.js";

export function docsPrimitivesPage(): string {
  const content = `
<div class="docs-wrapper">
  <h1>Primitives Reference</h1>
  <p class="subtitle">All 25 drawing primitives organized by category. Each primitive is used inside a zone's <code>primitives</code> list. All parameters are optional.</p>

  <nav class="toc">
    <h4>Contents</h4>
    <ul>
      <li><a href="#grids">Grids</a> &mdash; ruled_lines, dot_grid, graph_grid, isometric_grid, hex_grid</li>
      <li><a href="#content">Content</a> &mdash; label, page_number, date_field, text_field</li>
      <li><a href="#interactive">Interactive</a> &mdash; checkbox_column, numbering_column</li>
      <li><a href="#structure">Structure</a> &mdash; separator, border, accent_stripe, fill, columns, margin_line</li>
      <li><a href="#specialty">Specialty</a> &mdash; music_staff, calligraphy_lines, time_slots, habit_row, day_number_headers, rating_scale, progress_bar, watermark_text</li>
    </ul>
  </nav>

  <h2 id="grids">Grids</h2>

  <h3 id="ruled_lines">ruled_lines</h3>
  <p>Horizontal ruled lines filling the zone.</p>
  <table>
    <tr><th>Parameter</th><th>Default</th><th>Description</th></tr>
    <tr><td><code>spacing_mm</code></td><td>7.0</td><td>Vertical distance between lines</td></tr>
    <tr><td><code>color</code></td><td>#CCCCCC</td><td>Line color</td></tr>
    <tr><td><code>weight</code></td><td>0.3</td><td>Line width (points)</td></tr>
    <tr><td><code>style</code></td><td>solid</td><td><code>solid</code> or <code>dashed</code></td></tr>
  </table>

  <h3 id="dot_grid">dot_grid</h3>
  <p>Dot grid pattern filling the zone.</p>
  <table>
    <tr><th>Parameter</th><th>Default</th><th>Description</th></tr>
    <tr><td><code>spacing_mm</code></td><td>5.0</td><td>Distance between dots</td></tr>
    <tr><td><code>dot_radius</code></td><td>0.3</td><td>Radius of each dot (mm)</td></tr>
    <tr><td><code>color</code></td><td>#BBBBBB</td><td>Dot color</td></tr>
  </table>

  <h3 id="graph_grid">graph_grid</h3>
  <p>Square grid with optional major/minor line distinction.</p>
  <table>
    <tr><th>Parameter</th><th>Default</th><th>Description</th></tr>
    <tr><td><code>spacing_mm</code></td><td>5.0</td><td>Distance between grid lines</td></tr>
    <tr><td><code>color</code></td><td>#CCCCCC</td><td>Minor line color</td></tr>
    <tr><td><code>weight</code></td><td>0.2</td><td>Minor line width (points)</td></tr>
    <tr><td><code>major_every</code></td><td>none</td><td>Draw major lines every N lines</td></tr>
    <tr><td><code>major_color</code></td><td>none</td><td>Major line color (defaults to <code>color</code>)</td></tr>
    <tr><td><code>major_weight</code></td><td>0.5</td><td>Major line width (points)</td></tr>
  </table>

  <h3 id="isometric_grid">isometric_grid</h3>
  <p>Triangular/isometric grid with 60-degree angles for 3D sketching.</p>
  <table>
    <tr><th>Parameter</th><th>Default</th><th>Description</th></tr>
    <tr><td><code>spacing_mm</code></td><td>5.0</td><td>Distance between grid points</td></tr>
    <tr><td><code>color</code></td><td>#CCCCCC</td><td>Line color</td></tr>
    <tr><td><code>weight</code></td><td>0.2</td><td>Line width (points)</td></tr>
  </table>

  <h3 id="hex_grid">hex_grid</h3>
  <p>Hexagonal grid pattern with flat-topped hexagons.</p>
  <table>
    <tr><th>Parameter</th><th>Default</th><th>Description</th></tr>
    <tr><td><code>spacing_mm</code></td><td>8.0</td><td>Distance between hex centers</td></tr>
    <tr><td><code>color</code></td><td>#CCCCCC</td><td>Line color</td></tr>
    <tr><td><code>weight</code></td><td>0.2</td><td>Line width (points)</td></tr>
  </table>

  <h2 id="content">Content</h2>

  <h3 id="label">label</h3>
  <p>Static text label positioned within a zone.</p>
  <table>
    <tr><th>Parameter</th><th>Default</th><th>Description</th></tr>
    <tr><td><code>text</code></td><td>(empty)</td><td>Text to display</td></tr>
    <tr><td><code>font_size</code></td><td>9</td><td>Font size (points)</td></tr>
    <tr><td><code>font</code></td><td>Helvetica</td><td>Font name</td></tr>
    <tr><td><code>color</code></td><td>#333333</td><td>Text color</td></tr>
    <tr><td><code>align</code></td><td>left</td><td><code>left</code>, <code>center</code>, or <code>right</code></td></tr>
    <tr><td><code>position</code></td><td>top_left</td><td>Placement within zone</td></tr>
    <tr><td><code>padding_mm</code></td><td>none</td><td>Internal padding [top, right, bottom, left]</td></tr>
  </table>
  <p><strong>Positions:</strong> <code>top_left</code>, <code>top_center</code>, <code>top_right</code>, <code>center</code>, <code>bottom_left</code>, <code>bottom_center</code>, <code>bottom_right</code></p>

  <h3 id="page_number">page_number</h3>
  <p>Page number rendered at the bottom of the zone. Typically configured via <code>global.page_number</code>.</p>
  <table>
    <tr><th>Parameter</th><th>Default</th><th>Description</th></tr>
    <tr><td><code>font_size</code></td><td>7</td><td>Font size (points)</td></tr>
    <tr><td><code>color</code></td><td>#999999</td><td>Text color</td></tr>
    <tr><td><code>align</code></td><td>center</td><td><code>left</code>, <code>center</code>, or <code>right</code></td></tr>
    <tr><td><code>format</code></td><td>{n}</td><td><code>{n}</code> = page number, <code>{total}</code> = total pages</td></tr>
    <tr><td><code>font</code></td><td>Helvetica</td><td>Font name</td></tr>
  </table>

  <h3 id="date_field">date_field</h3>
  <p>Date placeholder with underline.</p>
  <table>
    <tr><th>Parameter</th><th>Default</th><th>Description</th></tr>
    <tr><td><code>format</code></td><td>Date: ____________</td><td>Display text</td></tr>
    <tr><td><code>font_size</code></td><td>8</td><td>Font size (points)</td></tr>
    <tr><td><code>color</code></td><td>#666666</td><td>Text color</td></tr>
    <tr><td><code>position</code></td><td>top_right</td><td>Placement within zone</td></tr>
    <tr><td><code>font</code></td><td>Helvetica</td><td>Font name</td></tr>
  </table>

  <h3 id="text_field">text_field</h3>
  <p>Labeled blank field with underline (e.g., "Name: ____").</p>
  <table>
    <tr><th>Parameter</th><th>Default</th><th>Description</th></tr>
    <tr><td><code>label</code></td><td>(empty)</td><td>Label text before the line</td></tr>
    <tr><td><code>width_mm</code></td><td>50</td><td>Width of the underline (mm)</td></tr>
    <tr><td><code>underline_color</code></td><td>#CCCCCC</td><td>Underline color</td></tr>
    <tr><td><code>position</code></td><td>top_left</td><td>Placement within zone</td></tr>
    <tr><td><code>font_size</code></td><td>8</td><td>Font size (points)</td></tr>
    <tr><td><code>font</code></td><td>Helvetica</td><td>Font name</td></tr>
    <tr><td><code>color</code></td><td>#666666</td><td>Text color</td></tr>
  </table>

  <h2 id="interactive">Interactive</h2>

  <h3 id="checkbox_column">checkbox_column</h3>
  <p>Vertical column of checkboxes along the left edge.</p>
  <table>
    <tr><th>Parameter</th><th>Default</th><th>Description</th></tr>
    <tr><td><code>spacing_mm</code></td><td>7.0</td><td>Vertical distance between checkboxes</td></tr>
    <tr><td><code>size_mm</code></td><td>3.0</td><td>Width/height of each checkbox</td></tr>
    <tr><td><code>color</code></td><td>#AAAAAA</td><td>Checkbox outline color</td></tr>
    <tr><td><code>shape</code></td><td>square</td><td><code>square</code> or <code>circle</code></td></tr>
    <tr><td><code>count</code></td><td>none</td><td>Max checkboxes (omit to fill zone)</td></tr>
  </table>

  <h3 id="numbering_column">numbering_column</h3>
  <p>Auto-numbered labels along the left edge.</p>
  <table>
    <tr><th>Parameter</th><th>Default</th><th>Description</th></tr>
    <tr><td><code>spacing_mm</code></td><td>7.0</td><td>Vertical distance between numbers</td></tr>
    <tr><td><code>start</code></td><td>1</td><td>Starting number</td></tr>
    <tr><td><code>font_size</code></td><td>6</td><td>Font size (points)</td></tr>
    <tr><td><code>color</code></td><td>#BBBBBB</td><td>Text color</td></tr>
    <tr><td><code>font</code></td><td>Helvetica</td><td>Font name</td></tr>
  </table>

  <h2 id="structure">Structure</h2>

  <h3 id="separator">separator</h3>
  <p>Single line along a zone edge.</p>
  <table>
    <tr><th>Parameter</th><th>Default</th><th>Description</th></tr>
    <tr><td><code>side</code></td><td>bottom</td><td><code>top</code>, <code>bottom</code>, <code>left</code>, or <code>right</code></td></tr>
    <tr><td><code>weight</code></td><td>0.5</td><td>Line width (points)</td></tr>
    <tr><td><code>color</code></td><td>#999999</td><td>Line color</td></tr>
    <tr><td><code>style</code></td><td>solid</td><td><code>solid</code> or <code>dashed</code></td></tr>
    <tr><td><code>inset_mm</code></td><td>0</td><td>Distance to inset from corners</td></tr>
  </table>

  <h3 id="border">border</h3>
  <p>Full rectangular border around a zone.</p>
  <table>
    <tr><th>Parameter</th><th>Default</th><th>Description</th></tr>
    <tr><td><code>color</code></td><td>#999999</td><td>Border color</td></tr>
    <tr><td><code>weight</code></td><td>0.5</td><td>Line width (points)</td></tr>
    <tr><td><code>radius_mm</code></td><td>0</td><td>Corner radius</td></tr>
    <tr><td><code>style</code></td><td>solid</td><td><code>solid</code> or <code>dashed</code></td></tr>
  </table>

  <h3 id="accent_stripe">accent_stripe</h3>
  <p>Colored stripe along a zone edge.</p>
  <table>
    <tr><th>Parameter</th><th>Default</th><th>Description</th></tr>
    <tr><td><code>side</code></td><td>left</td><td><code>left</code>, <code>right</code>, <code>top</code>, or <code>bottom</code></td></tr>
    <tr><td><code>width_mm</code></td><td>2.0</td><td>Width of stripe</td></tr>
    <tr><td><code>color</code></td><td>#3B6B8A</td><td>Stripe color</td></tr>
  </table>

  <h3 id="fill">fill</h3>
  <p>Solid background fill for a zone.</p>
  <table>
    <tr><th>Parameter</th><th>Default</th><th>Description</th></tr>
    <tr><td><code>color</code></td><td>#F5F5F5</td><td>Fill color</td></tr>
    <tr><td><code>opacity</code></td><td>1.0</td><td>Opacity from 0.0 to 1.0</td></tr>
  </table>

  <h3 id="columns">columns</h3>
  <p>Subdivide zone into equal columns with optional separator lines.</p>
  <table>
    <tr><th>Parameter</th><th>Default</th><th>Description</th></tr>
    <tr><td><code>count</code></td><td>2</td><td>Number of columns</td></tr>
    <tr><td><code>gutter_mm</code></td><td>5.0</td><td>Space between columns</td></tr>
    <tr><td><code>separator_color</code></td><td>none</td><td>Color of separator lines</td></tr>
    <tr><td><code>separator_weight</code></td><td>0.3</td><td>Separator line width (points)</td></tr>
  </table>

  <h3 id="margin_line">margin_line</h3>
  <p>Vertical or horizontal margin rule line.</p>
  <table>
    <tr><th>Parameter</th><th>Default</th><th>Description</th></tr>
    <tr><td><code>offset_mm</code></td><td>20.0</td><td>Distance from edge</td></tr>
    <tr><td><code>axis</code></td><td>x</td><td><code>x</code> (vertical) or <code>y</code> (horizontal)</td></tr>
    <tr><td><code>color</code></td><td>#FFCCCC</td><td>Line color</td></tr>
    <tr><td><code>style</code></td><td>solid</td><td><code>solid</code> or <code>dashed</code></td></tr>
    <tr><td><code>weight</code></td><td>0.4</td><td>Line width (points)</td></tr>
  </table>

  <h2 id="specialty">Specialty</h2>

  <h3 id="music_staff">music_staff</h3>
  <p>Standard 5-line music staves.</p>
  <table>
    <tr><th>Parameter</th><th>Default</th><th>Description</th></tr>
    <tr><td><code>staff_spacing_mm</code></td><td>2.0</td><td>Distance between staff lines</td></tr>
    <tr><td><code>color</code></td><td>#CCCCCC</td><td>Line color</td></tr>
    <tr><td><code>weight</code></td><td>0.3</td><td>Line width (points)</td></tr>
    <tr><td><code>staves_per_zone</code></td><td>none</td><td>Max staves (omit to fill zone)</td></tr>
    <tr><td><code>gap_mm</code></td><td>10.0</td><td>Space between staves</td></tr>
  </table>

  <h3 id="calligraphy_lines">calligraphy_lines</h3>
  <p>Lettering practice guide lines with ascender, waistline, baseline, and descender guides.</p>
  <table>
    <tr><th>Parameter</th><th>Default</th><th>Description</th></tr>
    <tr><td><code>x_height_mm</code></td><td>5.0</td><td>X-height (main letter body)</td></tr>
    <tr><td><code>ascender_mm</code></td><td>3.0</td><td>Space above x-height</td></tr>
    <tr><td><code>descender_mm</code></td><td>3.0</td><td>Space below baseline</td></tr>
    <tr><td><code>color</code></td><td>#CCCCCC</td><td>Guide line color</td></tr>
    <tr><td><code>baseline_color</code></td><td>none</td><td>Baseline color (defaults to <code>color</code>)</td></tr>
    <tr><td><code>weight</code></td><td>0.3</td><td>Line width (points)</td></tr>
    <tr><td><code>gap_mm</code></td><td>5.0</td><td>Space between line blocks</td></tr>
  </table>

  <h3 id="time_slots">time_slots</h3>
  <p>Vertical time axis with labeled hour markers for schedules.</p>
  <table>
    <tr><th>Parameter</th><th>Default</th><th>Description</th></tr>
    <tr><td><code>start_hour</code></td><td>6</td><td>Starting hour (24-hour format)</td></tr>
    <tr><td><code>end_hour</code></td><td>22</td><td>Ending hour</td></tr>
    <tr><td><code>interval_min</code></td><td>60</td><td>Interval between slots (minutes)</td></tr>
    <tr><td><code>color</code></td><td>#CCCCCC</td><td>Line color</td></tr>
    <tr><td><code>label_color</code></td><td>#999999</td><td>Label text color</td></tr>
    <tr><td><code>label_format</code></td><td>{h}</td><td><code>{h}</code>=hour, <code>{hh}</code>=2-digit, <code>{H}</code>=12-hour, <code>{ampm}</code>=am/pm</td></tr>
    <tr><td><code>font_size</code></td><td>6</td><td>Label font size (points)</td></tr>
    <tr><td><code>font</code></td><td>Helvetica</td><td>Font name</td></tr>
    <tr><td><code>weight</code></td><td>0.3</td><td>Line width (points)</td></tr>
    <tr><td><code>half_hour_style</code></td><td>dashed</td><td>Line style for half-hour marks (<code>solid</code> or <code>dashed</code>)</td></tr>
  </table>

  <h3 id="habit_row">habit_row</h3>
  <p>Row of checkable cells with label for habit tracking.</p>
  <table>
    <tr><th>Parameter</th><th>Default</th><th>Description</th></tr>
    <tr><td><code>label</code></td><td>(empty)</td><td>Row label text</td></tr>
    <tr><td><code>cells</code></td><td>7</td><td>Number of cells</td></tr>
    <tr><td><code>cell_shape</code></td><td>square</td><td><code>square</code> or <code>circle</code></td></tr>
    <tr><td><code>cell_size_mm</code></td><td>5.0</td><td>Width/height of each cell</td></tr>
    <tr><td><code>color</code></td><td>#CCCCCC</td><td>Cell outline color</td></tr>
    <tr><td><code>label_color</code></td><td>#666666</td><td>Label text color</td></tr>
    <tr><td><code>font_size</code></td><td>7</td><td>Label font size (points)</td></tr>
    <tr><td><code>font</code></td><td>Helvetica</td><td>Font name</td></tr>
    <tr><td><code>spacing_mm</code></td><td>1.0</td><td>Space between cells</td></tr>
    <tr><td><code>label_width_mm</code></td><td>none</td><td>Fixed width for label column (auto if omitted)</td></tr>
    <tr><td><code>label_underline</code></td><td>false</td><td>Show underline beneath label</td></tr>
  </table>

  <h3 id="day_number_headers">day_number_headers</h3>
  <p>Day-of-month numbers (1-31) aligned with habit_row cells.</p>
  <table>
    <tr><th>Parameter</th><th>Default</th><th>Description</th></tr>
    <tr><td><code>days</code></td><td>31</td><td>Number of day columns</td></tr>
    <tr><td><code>cell_size_mm</code></td><td>4.0</td><td>Width of each day column</td></tr>
    <tr><td><code>spacing_mm</code></td><td>0.8</td><td>Space between columns</td></tr>
    <tr><td><code>color</code></td><td>#999999</td><td>Text color</td></tr>
    <tr><td><code>font_size</code></td><td>5</td><td>Font size (points)</td></tr>
    <tr><td><code>font</code></td><td>Helvetica</td><td>Font name</td></tr>
    <tr><td><code>label_width_mm</code></td><td>25.0</td><td>Width reserved for row labels</td></tr>
  </table>

  <h3 id="rating_scale">rating_scale</h3>
  <p>Row of ratable shapes for mood trackers or reviews.</p>
  <table>
    <tr><th>Parameter</th><th>Default</th><th>Description</th></tr>
    <tr><td><code>min_val</code></td><td>1</td><td>Minimum rating value</td></tr>
    <tr><td><code>max_val</code></td><td>5</td><td>Maximum rating value</td></tr>
    <tr><td><code>shape</code></td><td>circle</td><td><code>circle</code> or <code>square</code></td></tr>
    <tr><td><code>size_mm</code></td><td>5.0</td><td>Width/height of each shape</td></tr>
    <tr><td><code>color</code></td><td>#CCCCCC</td><td>Shape outline color</td></tr>
    <tr><td><code>label_left</code></td><td>(empty)</td><td>Label on the left end of the scale</td></tr>
    <tr><td><code>label_right</code></td><td>(empty)</td><td>Label on the right end of the scale</td></tr>
    <tr><td><code>label_color</code></td><td>#999999</td><td>Label text color</td></tr>
    <tr><td><code>font_size</code></td><td>6</td><td>Label font size (points)</td></tr>
    <tr><td><code>font</code></td><td>Helvetica</td><td>Font name</td></tr>
    <tr><td><code>spacing_mm</code></td><td>2.0</td><td>Space between shapes</td></tr>
  </table>

  <h3 id="progress_bar">progress_bar</h3>
  <p>Segmented progress/completion bar.</p>
  <table>
    <tr><th>Parameter</th><th>Default</th><th>Description</th></tr>
    <tr><td><code>segments</code></td><td>10</td><td>Number of segments</td></tr>
    <tr><td><code>color</code></td><td>#CCCCCC</td><td>Segment outline color</td></tr>
    <tr><td><code>empty_color</code></td><td>#F0F0F0</td><td>Empty segment background</td></tr>
    <tr><td><code>height_mm</code></td><td>5.0</td><td>Bar height</td></tr>
    <tr><td><code>spacing_mm</code></td><td>1.0</td><td>Space between segments</td></tr>
  </table>

  <h3 id="watermark_text">watermark_text</h3>
  <p>Large background text overlay.</p>
  <table>
    <tr><th>Parameter</th><th>Default</th><th>Description</th></tr>
    <tr><td><code>text</code></td><td>(empty)</td><td>Watermark text</td></tr>
    <tr><td><code>font_size</code></td><td>72</td><td>Font size (points)</td></tr>
    <tr><td><code>color</code></td><td>#F0F0F0</td><td>Text color</td></tr>
    <tr><td><code>opacity</code></td><td>0.3</td><td>Opacity from 0.0 to 1.0</td></tr>
  </table>
</div>
`;

  return wrapPage("Primitives Reference", content, "/docs/primitives");
}
