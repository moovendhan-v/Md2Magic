/** Diagrams that are written in another way, as md2arch writes them. */

const id = (s: string) => s.trim().replace(/[^\p{L}\p{N}_]+/gu, "_").replace(/^_+|_+$/g, "").replace(/^(?=\d)/, "n") || "x";
const words = (s: string) => s.replace(/<br\s*\/?>/gi, " ").replace(/["\n]+/g, " ").replace(/\s+/g, " ").trim();

/** The tables of a DBML file, such as those of md2db: names, columns, keys and what connects them. */
export function fromDbml(text: string, most = 12): string {
  const bare = text.replace(/'''[\s\S]*?'''/g, "''").replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|\s)\/\/.*$/gm, "$1");
  const last = (s: string) => s.replace(/["`]/g, "").split(".").at(-1)!.trim();
  const refs: [string, string, string][] = [];
  const alias = new Map<string, string>();
  const tables: { name: string; columns: string[] }[] = [];
  for (const m of bare.matchAll(/^[ \t]*Table[ \t]+((?:"[^"]+"|[\w.])+)(?:[ \t]+as[ \t]+"?(\w+)"?)?[^{\n]*\{/gim)) {
    const name = last(m[1]);
    if (m[2]) alias.set(m[2], name);
    const columns: string[] = [];
    // Up to its own closing bracket: `indexes { … }` can be inside.
    let deep = 1;
    for (const l of bare.slice(m.index + m[0].length).split("\n")) {
      const c = deep === 1 && !/^\s*(?:indexes|checks|note)\b/i.test(l) && /^\s*("[^"]+"|\w+)[ \t]+("[^"]+"|[\w.]+(?:\([^)]*\))?(?:\[\])?)[ \t]*(?:\[(.*)\])?/.exec(l);
      if (c) {
        const more = c[3] ?? "";
        const ref = /\bref:\s*(<>|[<>-])\s*((?:"[^"]+"|[\w.])+)/i.exec(more);
        if (ref) refs.push([name, ref[2].replace(/["`]/g, "").split(".").at(-2) ?? "", ref[1]]);
        columns.push(`  ${id(c[1])} ${id(c[2].replace(/\(.*/, ""))}${/\b(pk|primary key)\b/i.test(more) ? " pk" : ref ? " fk" : /\bunique\b/i.test(more) ? " unique" : ""}`);
      }
      deep += (l.replace(/'[^']*'/g, "").match(/\{/g)?.length ?? 0) - (l.replace(/'[^']*'/g, "").match(/\}/g)?.length ?? 0);
      if (deep <= 0) break;
    }
    tables.push({ name, columns });
  }
  const PATH = '((?:"[^"]+"|[\\w])+(?:\\.(?:"[^"]+"|\\w+|\\([^)]*\\)))+)';
  for (const m of bare.matchAll(new RegExp(`\\bRef[^:{\\n]*(?::|\\{)\\s*${PATH}\\s*(<>|[<>-])\\s*${PATH}`, "gi"))) {
    const table = (s: string) => s.replace(/["`]/g, "").split(".").at(-2)!;
    refs.push([table(m[1]), table(m[3]), m[2]]);
  }
  const real = (n: string) => alias.get(n) ?? n;
  const ties = refs.map(([a, b, kind]) => [real(a), real(b), kind]);
  // Those with the most connections say the most about it.
  const ranked = tables.map((t) => ({ ...t, n: ties.filter(([a, b]) => a === t.name || b === t.name).length })).sort((a, b) => b.n - a.n).slice(0, most);
  const kept = new Set(ranked.map((t) => t.name));
  const seen = new Set<string>();
  const lines = ties.filter(([a, b]) => kept.has(a) && kept.has(b) && a !== b).flatMap(([a, b, kind]) => {
    const [from, to] = kind === ">" ? [b, a] : [a, b];
    const key = `${from} ${to}`;
    if (seen.has(key)) return [];
    seen.add(key);
    return [`${id(from)} -> ${id(to)} : ${kind === "-" ? "has one" : "has many"}`];
  });
  const rows = kept.size > 6 ? 4 : 7;
  return ["diagram erd", "", ...tables.filter((t) => kept.has(t.name)).map((t) => `entity ${id(t.name)} "${words(t.name)}" {\n${t.columns.slice(0, rows).join("\n") || "  id"}\n}`), "", ...lines].join("\n");
}

/** Mermaid: flowcharts, sequences and tables. Null for its other kinds. */
export function fromMermaid(text: string): string | null {
  const lines = text.split("\n").map((l) => l.replace(/%%.*$/, "").trim()).filter(Boolean);
  const head = lines.shift() ?? "";
  if (/^sequenceDiagram/.test(head)) {
    const people = new Map<string, string>();
    const arrows: string[] = [];
    const see = (n: string) => { if (!people.has(id(n))) people.set(id(n), words(n)); return id(n); };
    for (const l of lines) {
      const who = /^(?:create\s+)?(?:participant|actor)\s+(.+?)(?:\s+as\s+(.+))?$/.exec(l);
      const m = /^(.+?)\s*(<<)?(--?)(>>|>|x|\))[+-]?\s*(.+?)\s*:\s*(.*)$/.exec(l);
      if (who) people.set(id(who[1]), words(who[2] ?? who[1]));
      else if (m) arrows.push(`${see(m[1])} ${m[3] === "--" ? "-->" : "->"} ${see(m[5])} : ${words(m[6]) || "…"}`);
    }
    return arrows.length ? ["diagram sequence", "", ...[...people].map(([k, v]) => `${k} "${v}"`), "", ...arrows].join("\n") : null;
  }
  if (/^erDiagram/.test(head)) {
    const tables = new Map<string, string[]>();
    const ties: string[] = [];
    let open: string[] | undefined;
    const see = (n: string) => { if (!tables.has(id(n))) tables.set(id(n), []); return id(n); };
    for (const l of lines) {
      const tie = /^("[^"]+"|[\w-]+)\s+([|}o]{2})(--|\.\.)([|{o]{2})\s+("[^"]+"|[\w-]+)\s*:\s*(.*)$/.exec(l);
      const table = /^("[^"]+"|[\w-]+)(?:\[.*\])?\s*\{$/.exec(l);
      const column = open && /^(\S+)\s+(\S+)(?:\s+(PK|FK|UK))?/.exec(l);
      if (tie) ties.push(`${see(tie[1])} -> ${see(tie[5])} : ${words(tie[6]) || "has"}`);
      else if (table) open = tables.get(see(table[1]));
      else if (l === "}") open = undefined;
      else if (column) open!.push(`  ${id(column[2])} ${id(column[1])}${column[3] ? { PK: " pk", FK: " fk", UK: " unique" }[column[3]] : ""}`);
    }
    return tables.size ? ["diagram erd", "", ...[...tables].map(([k, c]) => `entity ${k} "${k}" {\n${c.slice(0, 7).join("\n") || "  id"}\n}`), "", ...ties].join("\n") : null;
  }
  const flow = /^(?:flowchart|graph)\s*(\w\w)?/.exec(head);
  if (!flow) return null;
  const boxes = new Map<string, string>();
  const arrows: string[] = [];
  const groups: string[] = [];
  const SHAPE = /^([\p{L}\p{N}_-]+?)(?:@\{[^}]*\}|(\(\[|\[\[|\[\(|\(\(|\{\{|\[|\(|\{|>)(.*?)(\]\)|\]\]|\)\]|\)\)|\}\}|\]|\)|\}))?(?::::\w+)?$/u;
  const see = (s: string) => {
    const m = SHAPE.exec(s.trim());
    if (!m) return null;
    const key = id(m[1]);
    if (m[3] !== undefined || !boxes.has(key)) boxes.set(key, `${key} "${words(m[3] ?? m[1])}"${m[2] === "{" ? " [shape: diamond]" : m[2] === "([" || m[2] === "((" ? " [shape: pill]" : m[2] === "[(" ? " [icon: database]" : ""}`);
    return key;
  };
  for (const l of lines.flatMap((x) => x.split(/;\s*/)).filter(Boolean)) {
    if (/^(?:style|classDef|class|linkStyle|click|direction)\b/.test(l)) continue;
    if (/^subgraph\b/.test(l)) { groups.push(l); continue; }
    if (l === "end") continue;
    const parts = l.split(/\s*(<?(?:--+|==+|-\.+-?)(?:\s*[^-=.>|\s][^->=|]*?\s*(?:--+|==+|\.+-))?(?:>|x|o)?(?=\s|[|\p{L}\p{N}])(?:\s*\|[^|]*\|)?)\s*/u);
    let before = parts[0].split(/\s+&\s+/).map(see);
    for (let i = 1; i + 1 < parts.length; i += 2) {
      const next = parts[i + 1].split(/\s+&\s+/).map(see);
      const label = words(/\|([^|]*)\|/.exec(parts[i])?.[1] ?? /^<?(?:--+|==+|-\.+-?)\s*([^->=.|]+?)\s*(?:--|==|\.)/.exec(parts[i])?.[1] ?? "");
      for (const a of before) for (const b of next) if (a && b) arrows.push(`${a} ${/\./.test(parts[i]) ? "-->" : "->"} ${b}${label ? ` : ${label}` : ""}`);
      before = next;
    }
  }
  return boxes.size ? ["diagram flowchart", `direction ${flow[1] === "TD" || flow[1] === "TB" ? "down" : "right"}`, "", ...boxes.values(), "", ...arrows].join("\n") : null;
}
