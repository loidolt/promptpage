/** MCP Tools & Connection Guide docs page. */

import { wrapPage } from "../layout.js";

export function docsToolsPage(): string {
  const content = `
<div class="docs-wrapper">
  <h1>MCP Tools &amp; Connection Guide</h1>
  <p class="subtitle">How to connect PromptPage to your AI client and use its tools.</p>

  <h2>Connecting</h2>

  <h3>Claude Desktop</h3>
  <p>Add the following to your Claude Desktop MCP configuration file (<code>claude_desktop_config.json</code>):</p>
  <pre><code>{
  "mcpServers": {
    "promptpage": {
      "url": "https://promptpage-mcp.&lt;your-subdomain&gt;.workers.dev/mcp"
    }
  }
}</code></pre>

  <h3>Claude Code</h3>
  <p>Add the server using the CLI:</p>
  <pre><code>claude mcp add promptpage https://promptpage-mcp.&lt;your-subdomain&gt;.workers.dev/mcp</code></pre>

  <h3>Cursor / Windsurf / Other MCP Clients</h3>
  <p>Point your MCP client to the Streamable HTTP endpoint:</p>
  <pre><code>https://promptpage-mcp.&lt;your-subdomain&gt;.workers.dev/mcp</code></pre>
  <p>The server uses the Streamable HTTP transport (the current MCP standard).</p>

  <h2>Available Tools</h2>

  <h3>list_layouts</h3>
  <p>List all available built-in layout templates with metadata.</p>
  <p><strong>Parameters:</strong> None</p>
  <p><strong>Returns:</strong> Array of objects with <code>id</code>, <code>name</code>, <code>description</code>, and <code>tags</code>.</p>
  <pre><code>// Example response
{
  "layouts": [
    {
      "id": "daily_planner",
      "name": "Daily Planner",
      "description": "Time-blocked daily page with priorities, tasks, and notes",
      "tags": ["planner", "daily", "productivity"]
    },
    ...
  ]
}</code></pre>

  <h3>list_page_sizes</h3>
  <p>List available page size presets with dimensions and margins.</p>
  <p><strong>Parameters:</strong> None</p>
  <p><strong>Returns:</strong> Array of presets with <code>id</code>, <code>name</code>, <code>width_mm</code>, <code>height_mm</code>, and <code>margins</code>.</p>

  <h3>get_layout_schema</h3>
  <p>Get the full YAML schema reference including primitives catalog, zone grammar, examples, and output rules. This is designed to be fed to an LLM so it can generate valid PromptPage YAML configs.</p>
  <p><strong>Parameters:</strong> None</p>
  <p><strong>Returns:</strong> A comprehensive text document with the complete YAML specification.</p>
  <p><strong>Typical workflow:</strong> The AI calls this tool first to learn the format, then generates YAML and passes it to <code>render_custom</code>.</p>

  <h3>render_template</h3>
  <p>Render a built-in layout to self-contained, print-ready HTML.</p>
  <table>
    <tr><th>Parameter</th><th>Type</th><th>Required</th><th>Description</th></tr>
    <tr><td><code>layout</code></td><td>string</td><td>Yes</td><td>Built-in layout ID (e.g. <code>"daily_planner"</code>)</td></tr>
    <tr><td><code>pages</code></td><td>number</td><td>No</td><td>Number of pages (1-50, default 1)</td></tr>
    <tr><td><code>overrides</code></td><td>object</td><td>No</td><td>Override global config values (colors, etc.)</td></tr>
  </table>
  <p><strong>Returns:</strong> Object with <code>html</code> (self-contained HTML string) and <code>metadata</code> (name, description, tags).</p>
  <pre><code>// Example: render Cornell notes with custom accent color
render_template({
  layout: "cornell_notes",
  pages: 5,
  overrides: {
    accent_color: "#8B5CF6"
  }
})</code></pre>

  <h3>render_custom</h3>
  <p>Render a custom layout from a full YAML config to self-contained HTML.</p>
  <table>
    <tr><th>Parameter</th><th>Type</th><th>Required</th><th>Description</th></tr>
    <tr><td><code>yaml_config</code></td><td>string</td><td>Yes</td><td>Complete layout YAML config</td></tr>
    <tr><td><code>pages</code></td><td>number</td><td>No</td><td>Number of pages (1-50, default 1)</td></tr>
  </table>
  <p><strong>Returns:</strong> Object with <code>html</code> and <code>metadata</code>.</p>

  <h2>Available Resources</h2>

  <h3>promptpage://primitives</h3>
  <p>Full primitive reference documentation in Markdown format with parameters, defaults, and valid ranges for all 23 drawing primitives.</p>

  <h3>promptpage://layouts/{layout_id}</h3>
  <p>Raw YAML source for each built-in layout template. Use <code>list_layouts</code> to get available IDs.</p>

  <h2>Typical AI Workflow</h2>
  <ol>
    <li>AI calls <code>get_layout_schema</code> to learn the YAML format</li>
    <li>User describes what they want (e.g. "a weekly planner with habit tracking")</li>
    <li>AI generates valid YAML based on the schema</li>
    <li>AI calls <code>render_custom</code> with the YAML to get print-ready HTML</li>
    <li>User opens the HTML in a browser and prints to PDF</li>
  </ol>
  <p>For built-in layouts, the AI can skip schema learning and call <code>render_template</code> directly.</p>

  <h2>Authentication</h2>
  <p>If the server has <code>MCP_AUTH_TOKEN</code> set as an environment variable, all MCP requests require a <code>Bearer</code> token in the <code>Authorization</code> header. The static site pages are always public.</p>
</div>
`;

  return wrapPage("MCP Tools & Connection Guide", content, "/docs/tools");
}
