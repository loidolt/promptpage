/** Layout Guide docs page. */

import { wrapPage } from "../layout.js";

export function docsLayoutPage(): string {
  const content = `
<div class="docs-wrapper">
  <h1>Layout Guide</h1>
  <p class="subtitle">The complete reference for defining PromptPage layouts in YAML.</p>

  <nav class="toc">
    <h4>Contents</h4>
    <ul>
      <li><a href="#file-structure">File Structure</a></li>
      <li><a href="#meta">Meta</a></li>
      <li><a href="#page-spec">Page Spec</a></li>
      <li><a href="#global-variables">Global Variables</a></li>
      <li><a href="#decorations">Decorations</a></li>
      <li><a href="#zones">Zones</a></li>
      <li><a href="#conditional-zones">Conditional Zones</a></li>
      <li><a href="#full-example">Full Example</a></li>
    </ul>
  </nav>

  <h2 id="file-structure">File Structure</h2>
  <p>A layout YAML file has four top-level sections:</p>
  <pre><code>meta:          # Name, description, tags
page_spec:     # Page size and margins
global:        # Shared variables (colors, fonts)
decorations:   # Full-page decorative elements (optional)
zones:         # Content layout tree</code></pre>

  <h2 id="meta">Meta</h2>
  <pre><code>meta:
  name: "Daily Planner"
  description: "Time-blocked daily page with priorities and notes"
  tags: [planner, daily, productivity]
  author: "Your Name"</code></pre>
  <p>All fields are optional. They're used for organization and returned in render responses.</p>

  <h2 id="page-spec">Page Spec</h2>

  <h3>Using a Preset</h3>
  <pre><code>page_spec:
  preset: a5_portrait</code></pre>

  <p>Available presets:</p>
  <table>
    <tr><th>Preset</th><th>Size (mm)</th><th>Margins (mm)</th></tr>
    <tr><td><code>a4_portrait</code></td><td>210 x 297</td><td>20 all sides</td></tr>
    <tr><td><code>a4_landscape</code></td><td>297 x 210</td><td>15 TB, 20 LR</td></tr>
    <tr><td><code>a5_portrait</code></td><td>148 x 210</td><td>15 all sides</td></tr>
    <tr><td><code>a5_landscape</code></td><td>210 x 148</td><td>12 TB, 15 LR</td></tr>
    <tr><td><code>letter_portrait</code></td><td>215.9 x 279.4</td><td>19 all sides</td></tr>
    <tr><td><code>half_letter</code></td><td>139.7 x 215.9</td><td>12 all sides</td></tr>
    <tr><td><code>b5_portrait</code></td><td>176 x 250</td><td>15 all sides</td></tr>
    <tr><td><code>b6_portrait</code></td><td>125 x 176</td><td>10 all sides</td></tr>
    <tr><td><code>pocket</code></td><td>89 x 140</td><td>8 all sides</td></tr>
    <tr><td><code>travelers_regular</code></td><td>110 x 210</td><td>10 all sides</td></tr>
    <tr><td><code>travelers_passport</code></td><td>89 x 124</td><td>8 all sides</td></tr>
  </table>

  <h3>Custom Dimensions</h3>
  <pre><code>page_spec:
  width_mm: 100
  height_mm: 200
  margin_top: 10
  margin_bottom: 10
  margin_left: 12
  margin_right: 12</code></pre>

  <h3>Binding</h3>
  <p>Add a gutter for ring-bound or stitched notebooks:</p>
  <pre><code>page_spec:
  preset: a5_portrait
  binding:
    side: left       # left, right, or top
    gutter_mm: 10    # extra margin on binding side</code></pre>

  <h2 id="global-variables">Global Variables</h2>
  <p>The <code>global</code> section defines shared values referenced anywhere using <code>{variable_name}</code>:</p>
  <pre><code>global:
  accent_color: "#3B6B8A"
  line_color: "#D4D4D4"
  label_color: "#888888"</code></pre>
  <p>Any string or numeric value becomes a substitution variable:</p>
  <pre><code>primitives:
  - type: accent_stripe
    color: "{accent_color}"    # resolves to "#3B6B8A"
  - type: ruled_lines
    color: "{line_color}"      # resolves to "#D4D4D4"</code></pre>

  <h3>Page Numbers</h3>
  <pre><code>global:
  page_number:
    enabled: true
    format: "{n}"         # {n} = page number, {total} = total pages
    font_size: 7
    color: "#BBBBBB"
    align: center         # left, center, right
    font: "Helvetica"</code></pre>

  <h2 id="decorations">Decorations</h2>
  <p>Decorations are drawn on the full page safe area before zones render:</p>
  <pre><code>decorations:
  - type: accent_stripe
    side: top
    width_mm: 2
    color: "{accent_color}"
  - type: border
    color: "#CCCCCC"
    weight: 0.3</code></pre>

  <h2 id="zones">Zones</h2>
  <p>Zones are the core layout system. A zone is either a <strong>leaf</strong> (draws primitives) or a <strong>split</strong> (subdivides into children).</p>

  <h3>Leaf Zone</h3>
  <pre><code>zones:
  primitives:
    - type: ruled_lines
      spacing_mm: 7
    - type: label
      text: "Notes"
      font_size: 8</code></pre>
  <p>Multiple primitives render in order within the same rectangle.</p>

  <h3>Split Zone</h3>
  <pre><code>zones:
  split: horizontal       # or vertical
  at: "60%"               # split method
  children:
    top:
      primitives: [...]
    bottom:
      primitives: [...]</code></pre>
  <ul>
    <li><code>horizontal</code> splits height (top/bottom)</li>
    <li><code>vertical</code> splits width (left/right)</li>
  </ul>

  <h3>Split Methods</h3>
  <p><strong>Percentage</strong> &mdash; two children at a percentage split:</p>
  <pre><code>split: horizontal
at: "60%"             # 60% top, 40% bottom</code></pre>

  <p><strong>Fixed mm</strong> &mdash; two children at a fixed offset:</p>
  <pre><code>split: vertical
at_mm: 30             # first child is 30mm, second gets the rest</code></pre>

  <p><strong>Equal</strong> &mdash; N equal-sized children:</p>
  <pre><code>split: horizontal
equal: 4              # four equal-height rows</code></pre>

  <p><strong>Ratio</strong> &mdash; proportional split:</p>
  <pre><code>split: vertical
ratio: [2, 3, 1]      # three columns in 2:3:1 ratio</code></pre>

  <h3>Nesting</h3>
  <p>Splits can be nested to any depth:</p>
  <pre><code>zones:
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
                - type: dot_grid</code></pre>

  <h3>Padding</h3>
  <p>Add internal padding to any leaf zone:</p>
  <pre><code>zones:
  padding_mm: [2, 4, 2, 4]     # [top, right, bottom, left]
  primitives: [...]</code></pre>
  <p>Padding can be specified as:</p>
  <ul>
    <li>Single value: <code>padding_mm: 5</code> &mdash; all sides</li>
    <li>Two values: <code>[5, 10]</code> &mdash; vertical, horizontal</li>
    <li>Four values: <code>[5, 10, 8, 10]</code> &mdash; top, right, bottom, left</li>
  </ul>

  <h2 id="conditional-zones">Conditional Zones</h2>
  <p>Show zones only on specific pages using <code>only:</code>:</p>
  <pre><code>children:
  cover:
    only: "first"
    primitives:
      - type: label
        text: "Cover Page"
        font_size: 24
  content:
    primitives:
      - type: ruled_lines</code></pre>

  <table>
    <tr><th>Condition</th><th>Pages shown</th></tr>
    <tr><td><code>odd</code></td><td>1, 3, 5, ...</td></tr>
    <tr><td><code>even</code></td><td>2, 4, 6, ...</td></tr>
    <tr><td><code>first</code></td><td>Page 1 only</td></tr>
    <tr><td><code>last</code></td><td>Last page only</td></tr>
    <tr><td><code>not_first</code></td><td>All except page 1</td></tr>
    <tr><td><code>not_last</code></td><td>All except last page</td></tr>
  </table>

  <h2 id="full-example">Full Example</h2>
  <pre><code>meta:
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
        date:
          primitives:
            - type: date_field
              format: "Date: ____________"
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
              color: "{accent_color}"
            - type: label
              text: "Summary"
              font_size: 7
              color: "{label_color}"
            - type: ruled_lines
              spacing_mm: 8
              color: "{line_color}"</code></pre>
</div>
`;

  return wrapPage("Layout Guide", content, "/docs/layout");
}
