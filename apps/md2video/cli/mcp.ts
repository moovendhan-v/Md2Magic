import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { createInterface } from "node:readline";
import { EXAMPLES, templatesFor } from "../src/lib/templates.ts";
import GUIDE from "../docs/guide.md?raw";
import { animations, changed, checked, Say, shown } from "./files.ts";
import { make, srtFor } from "./open.ts";

/* An MCP server on standard input and output, so that an AI can write a film, check it and make the video. */

const VERSIONS = ["2025-11-25", "2025-06-18", "2025-03-26", "2024-11-05"];
type Args = Record<string, string | undefined>;
interface Tool { name: string; description: string; args?: Record<string, string>; needs?: string[]; writes?: boolean; run: (a: Args) => string | Promise<string> }
const read = (file: string) => { if (!existsSync(file)) throw new Say(`There is no file ${file}.`); return readFileSync(file, "utf8"); };

export const TOOLS: Tool[] = [
  { name: "film_guide", description: "How to write a film as a Markdown file: settings, scenes, the voice and the camera, diagrams, and what makes it good. Read this before you write one.", run: () => GUIDE },
  { name: "find_animation", description: "Find the animations that fit what a scene should show, by meaning. Each comes with an example that you can change.", args: { words: "What the scene shows, such as: how our system changed over the years" }, needs: ["words"], run: (a) => shown(animations(a.words).slice(0, 4)) },
  {
    name: "find_film_template",
    description: "Choose a complete film by the problem to solve. Compare titles, use cases and theme settings, then call get_film_template with the best id. Supports optional genre filtering and limit/offset pagination for large libraries.",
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
    name: "get_film_template",
    description: "Get the editable Markdown and theme of one film. Keep the structure and replace the example facts with the user's own.",
    args: { id: "An exact id returned by find_film_template" }, needs: ["id"],
    run: ({ id }) => {
      const template = EXAMPLES.find((t) => t.id === id);
      if (!template) throw new Say("Unknown template. Choose an id from find_film_template.");
      return template.md;
    },
  },
  { name: "check_film", description: "Check a film. It names each mistake with its line and how to put it right. Do this after every change, until it says ready.", args: { file: "The path of the Markdown file" }, needs: ["file"], run: (a) => checked(a.file!, read(a.file!)).text },
  { name: "film_changes", description: "What changed in a film, scene by scene, since a Git commit, an older Markdown file, or a video that md2video made. Use it to say what a new version does differently.", args: { file: "The path of the Markdown file", since: "A commit, branch or tag, or the path of an older .md or .mp4. Without it, the last commit." }, needs: ["file"], run: (a) => { read(a.file!); return changed(a.file!, a.since || undefined); } },
  { name: "make_video", description: "Make the animated video, an MP4, from a Markdown film that is ready. It takes a few minutes, and it needs Chrome or Edge on this computer.", args: { file: "The path of the Markdown file", out: "The path of the MP4. Without it, beside the file.", srt: "yes: also the subtitles as a file (.srt) beside the video, for YouTube and others", subtitles: "no: none in the picture, for a website that shows the .srt" }, needs: ["file"], writes: true, run: async (a) => {
    const { bad, text } = checked(a.file!, read(a.file!));
    if (bad) throw new Say(text);
    const out = resolve(a.out ?? a.file!.replace(/\.[^./\\]+$/, "") + ".mp4");
    if (!/\.mp4$/i.test(out)) throw new Say("The name of the video has to end in .mp4");
    await make(resolve(a.file!), out, () => {}, undefined, { srt: a.srt === "yes", plain: a.subtitles === "no" });
    return `The video is at ${out}${a.srt === "yes" ? `, and its subtitles at ${srtFor(out)}` : ""}`;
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
    if (method === "initialize") return { protocolVersion: VERSIONS.includes(params.protocolVersion ?? "") ? params.protocolVersion : VERSIONS[0], capabilities: { tools: {} }, serverInfo: { name: "md2video", version: __VERSION__ }, instructions: "Makes animated videos with a voice from one Markdown file. Read film_guide, write the file, use check_film until it is ready, and then make_video." };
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
