/** Shared HTML layout wrapper for the documentation site. */

import { CSS } from "./styles.js";

const LOGO_SVG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="3" width="20" height="18" rx="2"/><line x1="8" y1="9" x2="16" y2="9"/><line x1="8" y1="13" x2="14" y2="13"/><line x1="8" y1="17" x2="12" y2="17"/></svg>`;

export function wrapPage(
  title: string,
  content: string,
  activePath: string = "/",
): string {
  const nav = (href: string, label: string) => {
    const cls = activePath === href ? ' class="active"' : "";
    return `<a href="${href}"${cls}>${label}</a>`;
  };

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title} - PromptPage</title>
<meta name="description" content="PromptPage MCP Server - Generate printable notebook templates from any AI client">
<style>${CSS}</style>
</head>
<body>
<nav class="nav">
  <div class="nav-inner">
    <a href="/" class="nav-brand">${LOGO_SVG} PromptPage</a>
    <div class="nav-links">
      ${nav("/docs/tools", "Get Started")}
      ${nav("/docs/layout", "Layout Guide")}
      ${nav("/docs/primitives", "Primitives")}
    </div>
  </div>
</nav>
${content}
<footer class="footer">
  PromptPage MCP Server v0.1.0 &middot;
  <a href="/docs/tools">Documentation</a> &middot;
  <a href="https://github.com/loidolt/printable-templates">GitHub</a>
</footer>
</body>
</html>`;
}
