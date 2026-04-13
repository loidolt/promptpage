# CLAUDE.md

## Project Overview

PromptPage is a dual-language engine for generating printable notebook page templates from declarative YAML configurations. It renders customizable layouts to PDF, SVG, PNG, or HTML.

- **Python CLI** (`src/promptpage/`): Core implementation with ReportLab PDF engine, Click CLI, Pydantic schemas
- **TypeScript MCP server** (`src/`): Cloudflare Workers deployment with HTML rendering engine, Zod schemas

## Build & Test Commands

### TypeScript (MCP server)
```bash
npm run embed-layouts   # Must run before tests (embeds YAML layouts as TS strings)
npm test                # Vitest tests
npm run type-check      # TypeScript strict mode check
npm run build           # Dry-run Cloudflare Workers deploy
npm run deploy          # Production deploy
```

### Python (CLI)
```bash
pip install -e ".[dev]"           # Install with dev dependencies
pytest tests/ -v                  # Run all tests
ruff check src/ tests/            # Lint
python -m promptpage validate <layout.yaml>  # Validate a layout
python -m promptpage render <layout.yaml> -o output.pdf  # Render
```

## Architecture

### Primitives
25 drawing primitives registered via `registerPrimitive()` (TS) or `@primitive` decorator (Python). Organized into: grids, content, structure, interactive, specialty.

Defaults: `src/config/defaults.ts` (`PRIMITIVE_DEFAULTS`)
Validation limits: `src/specs/validation.ts` (`PRIMITIVE_LIMITS`)

### Units
All internal coordinates are in **millimeters**. Use `PT_TO_MM` / `MM_TO_PT` from `src/specs/page-spec.ts` for conversion. Font sizes are in points.

### Config Flow
YAML config -> `parseLayoutYaml()` / `parseLayout()` -> zone tree resolution -> primitive rendering -> HTML/PDF output

### Zone System
Recursive zone tree with splits (horizontal/vertical), percentages, mm values, ratios, and equal divisions. Zones contain primitives lists.

### Sanitization
All user-facing string params (colors, fonts) are sanitized in `clampParams()` via `sanitizeColor()` and `sanitizeFont()`. Numeric params are clamped to defined ranges.

## Key Files

- `src/server.ts` - MCP server tools and resources
- `src/config/loader.ts` - YAML parsing and page spec resolution
- `src/config/schema.ts` - Zod schema definitions
- `src/engine/primitives/` - HTML primitive implementations
- `src/output/render.ts` - Rendering pipeline
- `src/layout/zone.ts` - Zone tree resolution
- `src/specs/page-spec.ts` - Page geometry (Rect, PageSpec, constants)
- `scripts/embed-layouts.ts` - Build script for embedding YAML as TS

## CI

GitHub Actions runs both Python (3.11, 3.12) and TypeScript jobs on push/PR to main. TS job includes type-check, tests, build, and auto-deploy on main push.
