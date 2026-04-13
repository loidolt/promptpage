/** Shared CSS for the PromptPage documentation site. */

export const CSS = `
:root {
  --accent: #3B6B8A;
  --accent-light: #4A8DB5;
  --accent-bg: #EDF4F8;
  --text: #1a1a2e;
  --text-muted: #64748b;
  --bg: #ffffff;
  --bg-alt: #f8fafc;
  --border: #e2e8f0;
  --code-bg: #f1f5f9;
  --radius: 8px;
  --max-width: 1100px;
}

* { margin: 0; padding: 0; box-sizing: border-box; }

body {
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
  color: var(--text);
  background: var(--bg);
  line-height: 1.6;
  -webkit-font-smoothing: antialiased;
}

a { color: var(--accent); text-decoration: none; }
a:hover { text-decoration: underline; }

/* Nav */
.nav {
  position: sticky; top: 0; z-index: 100;
  background: rgba(255,255,255,0.92);
  backdrop-filter: blur(12px);
  border-bottom: 1px solid var(--border);
}
.nav-inner {
  max-width: var(--max-width);
  margin: 0 auto;
  padding: 0 24px;
  height: 56px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.nav-brand {
  font-weight: 700;
  font-size: 18px;
  color: var(--accent);
  display: flex; align-items: center; gap: 8px;
}
.nav-brand svg { width: 24px; height: 24px; }
.nav-links { display: flex; gap: 24px; }
.nav-links a {
  font-size: 14px;
  font-weight: 500;
  color: var(--text-muted);
  transition: color 0.15s;
}
.nav-links a:hover, .nav-links a.active {
  color: var(--accent);
  text-decoration: none;
}

/* Footer */
.footer {
  border-top: 1px solid var(--border);
  padding: 32px 24px;
  text-align: center;
  color: var(--text-muted);
  font-size: 14px;
  background: var(--bg-alt);
}

/* Hero */
.hero {
  padding: 80px 24px 64px;
  text-align: center;
  background: linear-gradient(180deg, var(--accent-bg) 0%, var(--bg) 100%);
}
.hero h1 {
  font-size: 48px;
  font-weight: 800;
  letter-spacing: -1px;
  color: var(--accent);
  margin-bottom: 12px;
}
.hero .tagline {
  font-size: 20px;
  color: var(--text-muted);
  max-width: 600px;
  margin: 0 auto 32px;
}
.hero-actions {
  display: flex;
  gap: 12px;
  justify-content: center;
  flex-wrap: wrap;
}
.btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 10px 20px;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 600;
  transition: all 0.15s;
  cursor: pointer;
  border: none;
}
.btn-primary {
  background: var(--accent);
  color: white;
}
.btn-primary:hover {
  background: var(--accent-light);
  text-decoration: none;
}
.btn-outline {
  background: white;
  color: var(--accent);
  border: 1px solid var(--border);
}
.btn-outline:hover {
  border-color: var(--accent);
  text-decoration: none;
}

/* Features grid */
.features {
  max-width: var(--max-width);
  margin: 0 auto;
  padding: 64px 24px;
}
.features h2 {
  text-align: center;
  font-size: 28px;
  margin-bottom: 40px;
}
.features-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 24px;
}
.feature-card {
  padding: 24px;
  border: 1px solid var(--border);
  border-radius: var(--radius);
  transition: border-color 0.15s;
}
.feature-card:hover { border-color: var(--accent); }
.feature-card .icon {
  width: 40px; height: 40px;
  border-radius: 8px;
  background: var(--accent-bg);
  display: flex; align-items: center; justify-content: center;
  margin-bottom: 12px;
  font-size: 20px;
}
.feature-card h3 { font-size: 16px; margin-bottom: 4px; }
.feature-card p { font-size: 14px; color: var(--text-muted); }

/* Quick start */
.quickstart {
  max-width: var(--max-width);
  margin: 0 auto;
  padding: 64px 24px;
}
.quickstart h2 {
  font-size: 28px;
  margin-bottom: 8px;
}
.quickstart > p {
  color: var(--text-muted);
  margin-bottom: 32px;
}
.quickstart-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
  gap: 24px;
}
.quickstart-card {
  background: var(--bg-alt);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 24px;
}
.quickstart-card h3 {
  font-size: 15px;
  margin-bottom: 12px;
  display: flex;
  align-items: center;
  gap: 8px;
}
.step-num {
  background: var(--accent);
  color: white;
  width: 24px; height: 24px;
  border-radius: 50%;
  display: flex; align-items: center; justify-content: center;
  font-size: 13px; font-weight: 700;
  flex-shrink: 0;
}

/* Layout gallery */
.gallery {
  max-width: var(--max-width);
  margin: 0 auto;
  padding: 64px 24px;
  background: var(--bg-alt);
}
.gallery h2 {
  font-size: 28px;
  text-align: center;
  margin-bottom: 40px;
}
.gallery-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 16px;
}
.layout-card {
  background: white;
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 16px;
  transition: border-color 0.15s, box-shadow 0.15s;
}
.layout-card:hover {
  border-color: var(--accent);
  box-shadow: 0 2px 8px rgba(59,107,138,0.1);
}
.layout-card h4 { font-size: 14px; margin-bottom: 4px; }
.layout-card p { font-size: 12px; color: var(--text-muted); margin-bottom: 8px; }
.layout-card .tags { display: flex; flex-wrap: wrap; gap: 4px; }
.tag {
  font-size: 11px;
  padding: 2px 8px;
  border-radius: 12px;
  background: var(--accent-bg);
  color: var(--accent);
}

/* Table of contents */
.toc {
  background: var(--bg-alt);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 16px 24px;
  margin-bottom: 32px;
}
.toc h4 {
  font-size: 14px;
  font-weight: 600;
  margin-bottom: 8px;
  color: var(--text-muted);
  text-transform: uppercase;
  letter-spacing: 0.5px;
}
.toc ul {
  list-style: none;
  margin: 0;
  padding: 0;
}
.toc li {
  margin-bottom: 4px;
  font-size: 14px;
}
.toc a {
  font-weight: 500;
}

/* Docs content */
.docs-wrapper {
  max-width: var(--max-width);
  margin: 0 auto;
  padding: 48px 24px 64px;
}
.docs-wrapper h1 {
  font-size: 32px;
  margin-bottom: 8px;
}
.docs-wrapper > .subtitle {
  color: var(--text-muted);
  font-size: 16px;
  margin-bottom: 40px;
}
.docs-wrapper h2 {
  font-size: 22px;
  margin: 40px 0 16px;
  padding-bottom: 8px;
  border-bottom: 1px solid var(--border);
}
.docs-wrapper h3 {
  font-size: 17px;
  margin: 28px 0 12px;
  color: var(--accent);
}
.docs-wrapper p {
  margin-bottom: 12px;
}
.docs-wrapper ul, .docs-wrapper ol {
  margin: 0 0 16px 24px;
}
.docs-wrapper li { margin-bottom: 4px; }

/* Tables */
.docs-wrapper table {
  width: 100%;
  border-collapse: collapse;
  margin: 12px 0 24px;
  font-size: 14px;
}
.docs-wrapper th {
  text-align: left;
  padding: 8px 12px;
  background: var(--bg-alt);
  border: 1px solid var(--border);
  font-weight: 600;
  font-size: 13px;
}
.docs-wrapper td {
  padding: 8px 12px;
  border: 1px solid var(--border);
}
.docs-wrapper td code, .docs-wrapper th code {
  font-size: 13px;
}

/* Code */
code {
  font-family: "SF Mono", "Menlo", "Consolas", monospace;
  font-size: 0.9em;
  background: var(--code-bg);
  padding: 2px 6px;
  border-radius: 4px;
}
pre {
  background: var(--code-bg);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 16px;
  overflow-x: auto;
  margin: 12px 0 24px;
  font-size: 13px;
  line-height: 1.5;
}
pre code {
  background: none;
  padding: 0;
  font-size: inherit;
}

/* Responsive */
@media (max-width: 640px) {
  .hero h1 { font-size: 32px; }
  .hero .tagline { font-size: 16px; }
  .nav-links { gap: 16px; }
  .nav-links a { font-size: 13px; }
  .quickstart-grid { grid-template-columns: 1fr; }
}
`;
