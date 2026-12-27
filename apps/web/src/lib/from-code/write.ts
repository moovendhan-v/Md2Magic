import { apiPart } from "./api-page.ts";
import type { Flow } from "./flows.ts";
import { clean, type Graph, list, readable } from "./graph.ts";
import type { Api } from "./openapi.ts";

/** A name between quotes. `|` begins the small text under it. */
const quoted = (name: string, ...small: (string | undefined)[]) => `"${[name, ...small].filter(Boolean).join(" | ")}"`;

/** The graph in md2arch's language. */
export function diagramOf(g: Graph): string {
  const out = ["direction right"];
  const level = (parent: string | undefined, pad: string) => {
    for (const b of g.boxes) if (b.parent === parent) out.push(`${pad}${b.id} ${quoted(b.name, b.kind === "Service" && b.about ? undefined : b.kind, b.about)} [icon: ${b.icon}]`);
    for (const f of g.frames) {
      if (f.parent !== parent) continue;
      out.push(`${pad}group ${f.id} ${quoted(f.name)}${f.icon ? ` [icon: ${f.icon}]` : ""} {`);
      level(f.id, `${pad}  `);
      out.push(`${pad}}`);
    }
  };
  level(undefined, "");
  if (g.arrows.length) out.push("");
  // From outside to inside, as people read it.
  const outside = new Set(g.boxes.filter((b) => b.outside).map((b) => b.id));
  for (const a of [...g.arrows].sort((x, y) => Number(outside.has(y.from)) - Number(outside.has(x.from)))) out.push(`${a.from} ${a.dashed ? "-->" : "->"} ${a.to}${a.label ? ` : ${a.label}` : ""}`);
  return out.join("\n");
}

/** What is told about an API, and the flows that are left out of the page. */
export interface Told { api: Api; flows: Flow[]; off: Flow[] }

/** A first page about the files: a diagram for each kind, and what is not in it. */
export function pageOf(graphs: Graph[], files: string[], apis: Told[] = []): string {
  const alone = graphs.length + apis.length === 1;
  const title = !alone ? "From code" : apis.length ? apis[0].api.title : (graphs[0].name ?? `From ${graphs[0].of}`);
  const about = alone && apis[0]?.api.about ? [apis[0].api.about, ""] : [];
  const out = ["---", "app: md2docs", "---", `# ${title}`, "", ...about, `A first ${graphs.length ? "drawing" : "page"}, made from ${list(files.map((f) => clean(f, 80)), 6)}. Check it, and change what the files do not say.`, ""];
  for (const whole of graphs) {
    const g = readable(whole);
    out.push(`## ${g.of}`, "", `@summary: ${g.summary}`, "", "```md2arch", diagramOf(g), "```", "");
    for (const n of g.notes) out.push(`@note: ${n}`, "");
    if (g.left.length) out.push("### Not in the drawing", "", ...g.left.map((l) => `- ${l}`), "");
  }
  for (const t of apis) out.push(...apiPart(t.api, t.flows, t.off, alone));
  return `${out.join("\n").trimEnd()}\n`;
}
