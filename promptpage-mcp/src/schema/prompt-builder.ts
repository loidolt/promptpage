/** System prompt builder -- assembles the full schema reference for AI layout generation. */

import { PRIMITIVE_DEFAULTS } from "../config/defaults.js";
import { PRESETS } from "../specs/presets.js";
import { PRIMITIVE_LIMITS } from "../specs/validation.js";

export function buildSchemaDocument(): string {
  return [
    roleSection(),
    pageSpecsSection(),
    zoneGrammarSection(),
    primitiveCatalogSection(),
    examplesSection(),
    outputRulesSection(),
  ].join("\n\n");
}

function roleSection(): string {
  return `# Role

You are a layout designer for PromptPage, a printable notebook template engine.
Your job is to translate natural language descriptions of notebook pages into
valid PromptPage layout YAML configs.

You output ONLY valid YAML. No explanations, no markdown fences, no commentary.
Just the raw YAML layout config that can be directly parsed.`;
}

function pageSpecsSection(): string {
  const lines: string[] = ["# Available Page Sizes", ""];
  lines.push("Use these preset names in \`page_spec.preset\`:");
  lines.push("");

  for (const [name, spec] of Object.entries(PRESETS).sort(([a], [b]) => a.localeCompare(b))) {
    lines.push(
      `- \`${name}\`: ${spec.width}x${spec.height}mm, ` +
      `margins T${spec.margin_top}/B${spec.margin_bottom}/` +
      `L${spec.margin_left}/R${spec.margin_right}mm`,
    );
  }

  lines.push("");
  lines.push("You can also specify custom dimensions:");
  lines.push("```");
  lines.push("page_spec:");
  lines.push("  width_mm: 140");
  lines.push("  height_mm: 200");
  lines.push("  margin_top: 12");
  lines.push("  margin_bottom: 12");
  lines.push("  margin_left: 15");
  lines.push("  margin_right: 10");
  lines.push("```");
  lines.push("");
  lines.push("Binding gutter support:");
  lines.push("```");
  lines.push("page_spec:");
  lines.push("  preset: a5_portrait");
  lines.push("  binding:");
  lines.push("    side: left  # left, right, or top");
  lines.push("    gutter_mm: 3");
  lines.push("```");

  return lines.join("\n");
}

function zoneGrammarSection(): string {
  return `# Zone System

The page safe area is recursively subdivided into named rectangular zones.
Each zone either contains drawing primitives (leaf) or splits into children.

## Split Directions
- \`split: horizontal\` — divides top/bottom
- \`split: vertical\` — divides left/right

## Split Modes (exactly one per split)
- \`at: "60%"\` — percentage split, always produces exactly 2 children
- \`at_mm: 18\` — fixed mm offset from top/left edge, produces exactly 2 children
- \`equal: 4\` — N equal parts, produces N children
- \`ratio: [1, 1, 2]\` — proportional split, produces N children matching ratio length

## Children Format
Children are a dict of \`name: zone_config\`:
\`\`\`
children:
  left_panel:
    primitives: [...]
  right_panel:
    split: horizontal
    equal: 3
    children:
      top: ...
      middle: ...
      bottom: ...
\`\`\`

## Leaf Zones
A zone without \`split\` is a leaf. It has:
- \`primitives\`: list of drawing primitive configs
- \`padding_mm\`: optional padding (single number, [top,bottom], or [top,right,bottom,left])

## Rules
- Zones can be nested to any depth
- A zone with \`at\` or \`at_mm\` must have exactly 2 children
- A zone with \`equal: N\` must have exactly N children
- A zone with \`ratio: [a,b,c]\` must have exactly len(ratio) children
- Minimum zone dimension is 5mm — don't create tiny zones`;
}

function primitiveCatalogSection(): string {
  const lines: string[] = ["# Drawing Primitives", ""];
  lines.push("Each primitive is placed inside a zone's `primitives` list.");
  lines.push("Always include `type: primitive_name`. Other fields are optional");
  lines.push("and use defaults if omitted.");
  lines.push("");

  for (const name of Object.keys(PRIMITIVE_DEFAULTS).sort()) {
    const defaults = PRIMITIVE_DEFAULTS[name];
    const limits = PRIMITIVE_LIMITS[name] ?? {};

    lines.push(`## \`${name}\``);
    lines.push("| Parameter | Default | Range |");
    lines.push("|-----------|---------|-------|");

    for (const [param, defaultVal] of Object.entries(defaults)) {
      let rangeStr = "";
      if (param in limits) {
        const [lo, hi] = limits[param];
        rangeStr = `${lo}–${hi}`;
      }
      lines.push(`| \`${param}\` | \`${defaultVal}\` | ${rangeStr} |`);
    }
    lines.push("");
  }

  return lines.join("\n");
}

function examplesSection(): string {
  return `# Examples

## Example 1: Simple Ruled Page

User request: "A5 ruled notebook page"

\`\`\`yaml
meta:
  name: "Ruled Lines"
  description: "Simple ruled notebook page"
  tags: [basic, ruled, writing]

page_spec:
  preset: a5_portrait

global:
  line_color: "#D0D0D0"
  page_number:
    enabled: true
    format: "{n}"
    font_size: 7
    color: "#BBBBBB"
    align: center

zones:
  primitives:
    - type: ruled_lines
      spacing_mm: 7
      color: "{line_color}"
      weight: 0.3
\`\`\`

## Example 2: Cornell Notes (Multi-Zone)

User request: "Cornell note-taking page with cue column and summary"

\`\`\`yaml
meta:
  name: "Cornell Notes"
  description: "Cornell note-taking format with cue column and summary"
  tags: [notes, cornell, study]

page_spec:
  preset: a5_portrait

global:
  accent_color: "#2B5797"
  line_color: "#D0D0D0"
  label_color: "#888888"
  page_number:
    enabled: true
    format: "{n}"
    font_size: 7
    color: "#BBBBBB"
    align: center

decorations:
  - type: accent_stripe
    side: top
    width_mm: 1.5
    color: "{accent_color}"

zones:
  split: horizontal
  at: "15%"
  children:
    header:
      primitives:
        - type: text_field
          label: "Topic:"
          width_mm: 70
          position: top_left
          font_size: 9
          color: "#444444"
        - type: date_field
          format: "Date: __________"
          font_size: 8
          color: "{label_color}"
          position: top_right

    body:
      split: horizontal
      at: "80%"
      children:
        main:
          split: vertical
          at: "30%"
          children:
            cue_column:
              padding_mm: [2, 2, 2, 0]
              primitives:
                - type: label
                  text: "Cues / Questions"
                  font_size: 6
                  color: "{label_color}"
                  position: top_left
                - type: ruled_lines
                  spacing_mm: 8
                  color: "{line_color}"
                  weight: 0.2
                - type: separator
                  side: right
                  weight: 0.5
                  color: "{accent_color}"
            notes_area:
              padding_mm: [2, 0, 2, 3]
              primitives:
                - type: label
                  text: "Notes"
                  font_size: 6
                  color: "{label_color}"
                  position: top_left
                - type: ruled_lines
                  spacing_mm: 7
                  color: "{line_color}"
                  weight: 0.2

        summary:
          padding_mm: [3, 0, 0, 0]
          primitives:
            - type: separator
              side: top
              weight: 0.5
              color: "{accent_color}"
            - type: label
              text: "Summary"
              font_size: 6
              color: "{label_color}"
              position: top_left
            - type: ruled_lines
              spacing_mm: 8
              color: "{line_color}"
              weight: 0.2
\`\`\``;
}

function outputRulesSection(): string {
  return `# Output Rules

1. Output ONLY valid YAML. No markdown fences, no explanations, no commentary.
2. Always include \`meta\` (name, description, tags), \`page_spec\`, and \`zones\`.
3. Use \`global\` variables for colors that repeat (accent_color, line_color, label_color).
   Reference them as \`"{variable_name}"\` in primitive params.
4. Choose appropriate page size — A5 portrait for notebooks, A4/letter for full-size,
   landscape for wide formats like weekly planners and storyboards.
5. Never emit raw coordinates or measurements below the documented minimums.
6. Keep zone nesting reasonable (3-4 levels max).
7. Use \`decorations\` for page-level styling (accent stripes).
8. Enable page numbers when it makes sense for the content.
9. Use semantic zone names (header, schedule, notes — not zone1, zone2).
10. Pick tasteful, muted colors for lines and grids. Use a single accent color.
11. When the user mentions a page size, use it. When they don't, default to a5_portrait.
12. Consider usability: adequate line spacing for writing (6-8mm), readable labels,
    sufficient padding between zones.`;
}
