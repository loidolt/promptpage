/** Landing page content. */

import yaml from "js-yaml";
import { LAYOUTS } from "../../layouts/index.js";
import { wrapPage } from "../layout.js";

function buildLayoutGallery(): string {
  const cards = Object.entries(LAYOUTS).map(([id, yamlStr]) => {
    const raw = yaml.load(yamlStr) as Record<string, unknown>;
    const meta = (raw?.meta ?? {}) as Record<string, unknown>;
    const name = (meta.name as string) ?? id;
    const description = (meta.description as string) ?? "";
    const tags = (meta.tags as string[]) ?? [];

    const tagHtml = tags.slice(0, 3).map((t) => `<span class="tag">${t}</span>`).join("");

    return `<div class="layout-card">
  <h4>${name}</h4>
  <p>${description}</p>
  <div class="tags">${tagHtml}</div>
</div>`;
  });

  return cards.join("\n");
}

export function landingPage(): string {
  const layoutCount = Object.keys(LAYOUTS).length;

  const content = `
<section class="hero">
  <h1>PromptPage</h1>
  <p class="tagline">AI-powered printable template engine. Generate beautiful notebook pages, planners, and trackers from any AI client via MCP.</p>
  <div class="hero-actions">
    <a href="/docs/tools" class="btn btn-primary">Get Started</a>
    <a href="/docs/layout" class="btn btn-outline">View Docs</a>
  </div>
</section>

<section class="features">
  <h2>What can PromptPage do?</h2>
  <div class="features-grid">
    <div class="feature-card">
      <div class="icon">&#9998;</div>
      <h3>23 Drawing Primitives</h3>
      <p>Ruled lines, dot grids, graph paper, checkboxes, time slots, music staves, habit trackers, and more.</p>
    </div>
    <div class="feature-card">
      <div class="icon">&#128196;</div>
      <h3>${layoutCount} Built-in Layouts</h3>
      <p>Daily planners, Cornell notes, habit trackers, recipe cards, storyboards, and more ready to use.</p>
    </div>
    <div class="feature-card">
      <div class="icon">&#9881;</div>
      <h3>Zone-Based Layout</h3>
      <p>Recursive zone splitting system with percentage, fixed, equal, and ratio modes for pixel-perfect layouts.</p>
    </div>
    <div class="feature-card">
      <div class="icon">&#129302;</div>
      <h3>Any AI Client</h3>
      <p>Connect via MCP from Claude Desktop, Cursor, Windsurf, or any MCP-compatible client.</p>
    </div>
    <div class="feature-card">
      <div class="icon">&#128424;</div>
      <h3>Print-Ready HTML</h3>
      <p>Output is self-contained HTML with precise mm-based CSS. Print to PDF directly from any browser.</p>
    </div>
    <div class="feature-card">
      <div class="icon">&#127912;</div>
      <h3>Fully Customizable</h3>
      <p>Define custom layouts in YAML with variables, decorations, conditional zones, and page numbering.</p>
    </div>
  </div>
</section>

<section class="quickstart">
  <h2>Quick Start</h2>
  <p>Connect PromptPage to your AI client in one step.</p>
  <div class="quickstart-grid">
    <div class="quickstart-card">
      <h3><span class="step-num">1</span> Claude Desktop</h3>
      <p style="font-size:14px;color:var(--text-muted);margin-bottom:12px;">Add this to your Claude Desktop MCP config:</p>
      <pre><code>{
  "mcpServers": {
    "promptpage": {
      "url": "https://promptpage-mcp.&lt;your-subdomain&gt;.workers.dev/mcp"
    }
  }
}</code></pre>
    </div>
    <div class="quickstart-card">
      <h3><span class="step-num">2</span> Ask your AI</h3>
      <p style="font-size:14px;color:var(--text-muted);margin-bottom:12px;">Once connected, ask naturally:</p>
      <pre><code>"Create a daily planner with time slots
from 8am to 6pm, a priorities section,
and a notes area at the bottom"</code></pre>
      <p style="font-size:14px;color:var(--text-muted);margin-top:12px;">The AI uses the <code>get_layout_schema</code> tool to learn the YAML format, generates a config, and renders it with <code>render_custom</code>.</p>
    </div>
  </div>
</section>

<section class="gallery">
  <h2>Built-in Layouts</h2>
  <div class="gallery-grid">
    ${buildLayoutGallery()}
  </div>
</section>
`;

  return wrapPage("Home", content, "/");
}
