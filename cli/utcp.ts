import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { Say } from "./files.ts";
import { call, inputOf, type Source, TOOLS } from "./mcp.ts";

/* The same tools for UTCP (https://utcp.io), where an agent reads a manual and then calls each tool itself. */

/** Where npx gets this from. The website has the package too, so nobody has to wait for npm. */
export const RUN = "https://md2api.cybertechmind.com/md2api.tgz";
export const manual = (origin: string) => ({
  utcp_version: "1.0.1",
  manual_version: __VERSION__,
  tools: TOOLS.map((t) => ({
    name: t.name,
    description: t.description,
    inputs: { type: "object", properties: { body: inputOf(t) }, required: ["body"] },
    outputs: { type: "object", properties: { result: { type: "string", description: "The answer, as Markdown" }, error: { type: "string", description: "Set instead of result when it did not work" } } },
    tags: ["api", "openapi", "swagger", "integration"],
    tool_call_template: { call_template_type: "http", http_method: "POST", url: `${origin}/tools/${t.name}`, content_type: "application/json", body_field: "body" },
  })),
});
/** What a UTCP client needs to start this itself. */
export const template = (args: string[]) => ({ name: "md2api", call_template_type: "mcp", config: { mcpServers: { local: { transport: "stdio", command: "npx", args: ["-y", RUN, "mcp", ...args] } } } });
export function addTo(file: string, args: string[]): string {
  let now: { manual_call_templates?: { name?: string }[] } = {};
  if (existsSync(file)) try { now = JSON.parse(readFileSync(file, "utf8")); } catch { throw new Say(`${file} is not JSON, so it was left as it is. Correct it, and run this again.`); }
  writeFileSync(file, `${JSON.stringify({ ...now, manual_call_templates: [...(now.manual_call_templates ?? []).filter((t) => t.name !== "md2api"), template(args)] }, null, 2)}\n`);
  return `md2api is in ${file}\n\nTo use it in Claude Code:\n  claude mcp add utcp -e UTCP_CONFIG_FILE="${file}" -- npx -y @utcp/code-mode-mcp`;
}
/** The manual and the tools over HTTP, only for programs on this computer. */
export function http(source: Source, port: number) {
  const server = createServer((req, res) => {
    const end = (status: number, body: object) => { res.writeHead(status, { "content-type": "application/json", "x-content-type-options": "nosniff" }); res.end(JSON.stringify(body, null, 2)); };
    void (async () => {
      // A website that is open in a browser must not be able to ask, also not under a name that leads to this computer.
      if (req.headers.origin || !/^(localhost|127\.0\.0\.1)(:\d+)?$/.test(req.headers.host ?? "")) return end(403, { error: "Only programs on this computer can ask here." });
      if (req.method === "GET" && /^\/(utcp)?$/.test(req.url ?? "")) return end(200, manual(`http://${req.headers.host}`));
      const name = /^\/tools\/(\w+)$/.exec(req.url ?? "")?.[1];
      if (!name || !TOOLS.some((t) => t.name === name)) return end(404, { error: "There is no such tool. The manual is at /utcp." });
      if (req.method !== "POST") return end(405, { error: "Use POST." });
      let text = "";
      for await (const x of req.setEncoding("utf8")) if ((text += x).length > 5_000_000) return end(413, { error: "This is too much." });
      let args: unknown;
      try { args = JSON.parse(text || "{}"); } catch { return end(400, { error: "This is not JSON." }); }
      if (typeof args !== "object" || !args || Array.isArray(args)) return end(400, { error: "Send an object." });
      const got = await call(name, args as Record<string, string>, source);
      end(got.bad ? 422 : 200, got.bad ? { error: got.text } : { result: got.text });
    })().catch((e: Error) => { if (!res.headersSent) end(500, { error: e.message }); });
  });
  server.listen(port, "127.0.0.1");
  return server;
}
