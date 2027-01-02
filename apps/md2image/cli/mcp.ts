import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { createInterface } from "node:readline";
import { EXAMPLES, templatesFor } from "../src/lib/templates.ts";
import GUIDE from "../docs/guide.md?raw";
import { checked, layouts, Say, shown } from "./files.ts";
import { folderFor, make } from "./open.ts";

/* An MCP server on standard input and output, so that an AI can write a file, check it and make the images. */

const VERSIONS = ["2025-11-25", "2025-06-18", "2025-03-26", "2024-11-05"];
type Args = Record<string, string | undefined>;
interface Tool { name: string; description: string; args?: Record<string, string>; needs?: string[]; writes?: boolean; run: (a: Args) => string | Promise<string> }
const read = (file: string) => { if (!existsSync(file)) throw new Say(`There is no file ${file}.`); return readFileSync(file, "utf8"); };

export const TOOLS: Tool[] = [
  { name: "image_guide", description: "How to write images as a Markdown file: sizes, settings, layouts, diagrams, the text of the post, and what makes people stop. Read this before you write one.", run: () => GUIDE },
  { name: "find_layout", description: "Find the layouts that fit what an image should show. Each comes with an example that you can change.", args: { words: "What the image shows, such as: before and after" }, needs: ["words"], run: (a) => shown(layouts(a.words).slice(0, 4)) },
  {
    name: "find_image_template",
    description: "Choose a complete image post or carousel by the problem to solve. Compare titles, use cases and theme settings, then call get_image_template with the best id. Supports optional genre filtering and limit/offset pagination for large libraries.",
    args: {
      words: "Situation and desired result, e.g. a Playwright test fails intermittently in CI. Omit to browse templates.",
      genre: "Optional genre filter (case-insensitive), e.g. Cloud, Backend, DevOps, Security, Engineering.",
      limit: "Optional max number of results to return (e.g. 20).",
      offset: "Optional number of results to skip for pagination (default 0).",
    },
    run: ({ words = "", genre, limit, offset }) => {
      const lim = limit !== undefined && /^\d+$/.test(limit) ? Number(limit) : words.trim() ? 4 : undefined;
      const off = offset !== undefined && /^\d+$/.test(offset) ? Number(offset) : 0;
      const hits = templatesFor(words, { genre, limit: lim, offset: off });
      return JSON.stringify(hits.map(({ id, title, genre: g, about, look }) => ({ id, title, genre: g, description: about, look })));
    },
  },
  {
    name: "get_image_template",
    description: "Get the editable Markdown and theme of one image post or carousel. Keep the structure and replace the example facts with the user's own.",
    args: { id: "An exact id returned by find_image_template" }, needs: ["id"],
    run: ({ id }) => {
      const template = EXAMPLES.find((t) => t.id === id);
      if (!template) throw new Say("Unknown template. Choose an id from find_image_template.");
      return template.md;
    },
  },
  { name: "check_images", description: "Check a file. It names each mistake with its line and how to put it right. Do this after every change, until it says ready.", args: { file: "The path of the Markdown file" }, needs: ["file"], run: (a) => checked(a.file!, read(a.file!)).text },
  { name: "make_images", description: "Make all images from a Markdown file that is ready, each in each of its sizes, as PNG, and a PDF for a carousel. It needs Chrome or Edge on this computer. Look at the images afterwards.", args: { file: "The path of the Markdown file", out: "The path of a folder for them. Without it, beside the file." }, needs: ["file"], writes: true, run: async (a) => {
    const { bad, text } = checked(a.file!, read(a.file!));
    if (bad) throw new Say(text);
    const file = resolve(a.file!);
    return `The images are there:\n${(await make(file, a.out ?? folderFor(file))).join("\n")}`;
  } },
];
export async function call(name: string | undefined, args: Args): Promise<{ text: string; bad?: boolean }> {
  const tool = TOOLS.find((t) => t.name === name);
  if (!tool) return { text: `There is no tool “${name}”.`, bad: true };
  try {
    for (const n of tool.needs ?? []) if (typeof args[n] !== "string" || !args[n].trim()) throw new Say(`“${n}” is missing.`);
    return { text: await tool.run(args) };
  } catch (e) { return { text: e instanceof Error ? e.message : String(e), bad: true }; }
}
export function mcp() {
  const send = (m: object) => process.stdout.write(`${JSON.stringify({ jsonrpc: "2.0", ...m })}\n`);
  const answer = async (method: string, params: { name?: string; arguments?: Args; protocolVersion?: string } = {}): Promise<object | undefined> => {
    if (method === "initialize") return { protocolVersion: VERSIONS.includes(params.protocolVersion ?? "") ? params.protocolVersion : VERSIONS[0], capabilities: { tools: {} }, serverInfo: { name: "md2image", version: __VERSION__ }, instructions: "Makes images for posts, carousels, stories and thumbnails from one Markdown file. Read image_guide, write the file, use check_images until it is ready, and then make_images." };
    if (method === "ping") return {};
    if (method === "tools/list") return { tools: TOOLS.map((t) => ({ name: t.name, description: t.description, inputSchema: { type: "object", properties: Object.fromEntries(Object.entries(t.args ?? {}).map(([k, description]) => [k, { type: "string", description }])), required: t.needs ?? [] }, annotations: { readOnlyHint: !t.writes, openWorldHint: !!t.writes } })) };
    if (method !== "tools/call") return undefined;
    const { text, bad } = await call(params.name, params.arguments ?? {});
    return { content: [{ type: "text", text }], ...(bad && { isError: true }) };
  };
  createInterface({ input: process.stdin }).on("line", (line) => {
    if (!line.trim()) return;
    let m: { id?: string | number; method?: string; params?: object };
    try { m = JSON.parse(line); } catch { return send({ id: null, error: { code: -32700, message: "This is not JSON." } }); }
    // What has no id is only news, and wants no answer.
    if (m.id === undefined || !m.method) return;
    void answer(m.method, m.params).then((result) => send(result ? { id: m.id, result } : { id: m.id, error: { code: -32601, message: `${m.method} is not known here.` } }));
  });
}
