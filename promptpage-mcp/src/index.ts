/** Cloudflare Worker entrypoint for the PromptPage MCP server. */

import { McpAgent } from "agents/mcp";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { createServer } from "./server.js";

// Ensure all primitives are registered
import "./engine/primitives/index.js";

// Site pages
import { landingPage } from "./site/pages/landing.js";
import { docsLayoutPage } from "./site/pages/docs-layout.js";
import { docsPrimitivesPage } from "./site/pages/docs-primitives.js";
import { docsToolsPage } from "./site/pages/docs-tools.js";
import { CSS } from "./site/styles.js";

interface Env {
  MCP_AUTH_TOKEN?: string;
}

export class PromptPageMCP extends McpAgent {
  server = createServer();

  async init() {
    // Tools/resources are registered in createServer()
  }
}

function htmlResponse(html: string): Response {
  return new Response(html, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}

export default {
  fetch(request: Request, env: Env, ctx: ExecutionContext) {
    const url = new URL(request.url);
    const path = url.pathname;

    // Static site routes (no auth required)
    if (path === "/") return htmlResponse(landingPage());
    if (path === "/docs/layout") return htmlResponse(docsLayoutPage());
    if (path === "/docs/primitives") return htmlResponse(docsPrimitivesPage());
    if (path === "/docs/tools") return htmlResponse(docsToolsPage());
    if (path === "/styles.css") {
      return new Response(CSS, {
        headers: {
          "Content-Type": "text/css; charset=utf-8",
          "Cache-Control": "public, max-age=86400",
        },
      });
    }

    // JSON API info endpoint
    if (path === "/api/info") {
      return new Response(
        JSON.stringify({
          name: "PromptPage MCP Server",
          version: "0.1.0",
          description: "Generate printable notebook templates from YAML configs",
        }),
        { headers: { "Content-Type": "application/json" } },
      );
    }

    // MCP routes (auth check applies here)
    if (env.MCP_AUTH_TOKEN) {
      const auth = request.headers.get("Authorization");
      if (auth !== `Bearer ${env.MCP_AUTH_TOKEN}`) {
        return new Response("Unauthorized", { status: 401 });
      }
    }

    return PromptPageMCP.mount("/mcp").fetch(request, env, ctx);
  },
} satisfies ExportedHandler<Env>;
