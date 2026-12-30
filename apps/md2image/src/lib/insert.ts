import { addSheet, mediaSheet } from "./edit.ts";
import { frontOf, isEmpty, readDoc } from "./doc.ts";
import { partsOf, SETTINGS, spotsOf, type Option } from "./options.ts";

/** What can be put into an empty line. `/` or `@` at its beginning asks for it, so nobody has to know how it is written. */
export interface Insert extends Option {
  /** Other words for it. */
  like?: string;
  /** A small file that shows what it looks like. */
  example?: string;
  /** The layout that shows the example, if it is not chosen by itself. */
  use?: string;
  /** The text with it, and what is then chosen in it, so that one can write at once. */
  put?(): Put;
  /** Something else has to be asked first. */
  ask?: "slides" | "own" | "layout";
  /** What becomes of the picture that was asked for. */
  own?(src: string): string;
}
export interface Put { md: string; from: number; to: number; /** The image to show, if it is a new one. */ sheet?: number; /** The line whose menu is opened next. */ open?: number }
export interface Inserts {
  title: string;
  options: Insert[];
  /** The text without what was typed to ask. */
  clean: string;
  /** The image that the line is in, or -1. */
  sheet: number;
  /** Puts a picture of your own there. */
  own(src: string): string;
}
export interface Effect { id: string; about: string; like?: string; example: string }

const PARTS: [value: string, name: string, about: string, like: string, text: string][] = [
  ["slide-cards", "Cards", "Up to six things with an icon", "features grid boxes", ":::cards style=grid cols=3\n- rocket | Fast | What this means\n- shield | Safe | What this means\n- heart | Simple | What this means\n:::"],
  ["slide-flow", "Flow", "Steps with arrows between them", "process pipeline steps", ":::flow style=pipeline\n- pencil | Write | On a branch\n- eye | Review | Someone reads it\n- rocket | Release | For everybody\n:::"],
  ["slide-stats", "Numbers", "A few large numbers", "stats metrics kpi", ":::stats style=boxed\n- 3 | Steps to begin\n- 1 | File for everything\n- 0 | Servers to pay\n:::"],
  ["slide-chart", "Chart", "Columns, a line or a ring", "graph bar donut pie", ":::chart style=column\n- Monday | 12\n- Tuesday | 18\n- Wednesday | 27\n:::"],
  ["slide-timeline", "Timeline", "What happens when", "roadmap milestones history plan", ":::timeline style=h\n- Week 1 | The first idea\n- Week 2 | Something to try\n- Week 3 | For everybody\n:::"],
  ["slide-list", "List with ticks", "What is done, or included", "checklist points", ":::list style=check\n- The first thing\n- The second thing\n- The third thing\n:::"],
  ["slide-columns", "Two columns", "Two sides beside each other", "compare versus before after", "### Before\n- The old way\n- What was hard\n\n|||\n\n### After\n- The new way\n- What is easy now"],
  ["slide-terminal", "Terminal", "Commands and their answers", "console shell command line", ":::terminal bash\n$ npm install\n$ npm run dev\nReady on localhost:3000\n:::"],
  ["slide-note", "Note", "Something to look out for", "tip warning callout", "> [!TIP] Good to know\n> Say it in one short sentence."],
];
const DIAGRAMS: [value: string, name: string, about: string, like: string, text: string][] = [
  ["cloud", "Cloud architecture", "Systems and how they talk to each other", "aws azure gcp md2arch diagram architecture system", "## How it fits together\n\n```md2arch\ndiagram architecture\ndirection right\n\nuser \"Customer\" [icon: users]\ngroup aws \"AWS Cloud\" [icon: cloud, color: #f59e0b] {\n  gate \"API Gateway\" [icon: aws-api-gateway]\n  app \"Orders\" [icon: aws-lambda]\n  db \"Order table\" [icon: aws-dynamodb]\n}\n\n1. user -> gate : Buys\n2. gate -> app\n3. app -> db : Saves\n```"],
  ["flowchart", "Flowchart", "Steps and decisions", "md2arch diagram workflow process decision", "## What happens next\n\n```md2arch\ndiagram flowchart\ndirection right\n\nstart \"New order\" [icon: cart, shape: pill]\npaid \"Paid?\" [shape: diamond]\npack \"Pack it\" [icon: box]\nask \"Send a reminder\" [icon: mail]\n\n1. start -> paid\n2. paid -> pack : yes\n3. paid -> ask : no\n```"],
  ["sequence", "Messages in order", "Who asks whom, one after the other", "md2arch sequence diagram request response api", "## Who talks to whom\n\n```md2arch\ndiagram sequence\n\nbrowser \"Browser\" [icon: browser]\nserver \"Server\" [icon: server]\ndb \"Database\" [icon: database]\n\nbrowser -> server : Sign in\nserver -> db : Is it right?\ndb --> server : Yes\nserver --> browser : A cookie\n```"],
  ["tables", "Database tables", "Tables, their fields and what connects them", "md2arch erd entity relationship schema sql md2db", "## What we save\n\n```md2arch\ndiagram erd\n\nentity customers \"customers\" {\n  id uuid pk\n  email text\n}\nentity orders \"orders\" {\n  id uuid pk\n  customer_id uuid fk\n  total numeric\n}\ncustomers -> orders : has many\n```"],
];
/** What lies on top. It can be dragged to its place afterwards. */
const TOPS: [value: string, name: string, about: string, like: string, text: string][] = [
  ["words on top", "Words on top", "Anywhere, in any size", "text title sticker", "@add text \"«Your words»\" at 75 20 size 8"],
  ["label on top", "Label on top", "Words on your colour", "badge tag new", "@add label \"«New»\" at 85 12"],
  ["icon on top", "Icon on top", "From lucide.dev", "symbol lucide", "@add icon «rocket» at 85 15"],
  ["arrow on top", "Arrow on top", "Points at something", "pointer line", "@add arrow at «35 50 to 65 50»"],
  ["frame on top", "Frame on top", "Around what is important", "box rectangle highlight circle", "@add box at 50 50 size «40 20»"],
];
const slide = (name: string, text: string) => `## ${name}\n\n\`\`\`md2slides\n# ${name === "Note" ? "Before you begin" : "The title of the slide"}\n\n${text}\n\`\`\``;
const big = (s: string) => s[0].toUpperCase() + s.slice(1);

/** What a line belongs to: the settings, a block of another app, code, or the images themselves. */
function placeIn(lines: string[], line: number): { kind: "front" | "arch" | "slides" | "code" | "doc"; block: string[] } {
  let i = 0;
  if (frontOf(lines.join("\n"))[1] !== lines.join("\n")) {
    const end = lines.findIndex((l, k) => k > 0 && /^---\s*$/.test(l));
    if (end > 0) {
      if (line - 1 <= end) return { kind: "front", block: [] };
      i = end + 1;
    }
  }
  for (; i < line; i++) {
    const m = /^ {0,3}(`{3,}|~{3,})[ \t]*([\w-]*)/.exec(lines[i]);
    if (!m) continue;
    const end = new RegExp(`^ {0,3}${m[1][0]}{${m[1].length},}[ \\t]*$`);
    const from = i + 1;
    while (++i < lines.length && !end.test(lines[i]));
    if (line - 1 <= i) return { kind: /^(md2)?arch$/i.test(m[2]) ? "arch" : /^(md2)?slides$/i.test(m[2]) ? "slides" : "code", block: lines.slice(from, i).filter((_, k) => from + k !== line - 1) };
  }
  return { kind: "doc", block: [] };
}

/**
 * What can be put into this line, counted from 1, or null if the line doesn't ask. What stands behind `/` or `@`
 * narrows it. `empty`: an empty line asks too.
 */
export function insertsAt(md: string, line: number, effects: Effect[], empty = false): Inserts | null {
  const lines = md.split("\n");
  const typed = /^\s*(?:(\/)([\p{L}\d][\p{L}\d -]*)?|(@)([a-z]*))?$/iu.exec(lines[line - 1] ?? "x");
  if (!typed || (!typed[1] && !typed[3] && !empty)) return null;
  const { kind, block } = placeIn(lines, line);
  if (kind === "code") return null;
  const asked = (typed[2] ?? typed[4] ?? "").trim().toLowerCase();
  const clean = lines.map((l, i) => (i === line - 1 ? "" : l)).join("\n");
  const start = lines.slice(0, line - 1).reduce((n, l) => n + l.length + 1, 0);
  /** Text in the place of the line. `«` and `»` are around what is chosen afterwards. */
  const here = (text: string, sheet?: number): Put => {
    const [a, b] = [text.indexOf("«"), text.indexOf("»")];
    const bare = text.replace(/[«»]/g, "");
    return { md: clean.slice(0, start) + bare + clean.slice(start), from: start + (a < 0 ? bare.length : a), to: start + (a < 0 ? bare.length : b - 1), sheet };
  };
  const doc = readDoc(clean);
  const sheet = doc.sheets.findLast((s) => s.line <= line);
  const at = sheet?.id ?? -1;
  const bare = !!sheet && isEmpty(sheet) && !sheet.use;
  /** An image behind this one, or in it if it has only a heading so far. */
  const whole = (text: string): Put => {
    if (bare) return here(text.trim().replace(/^(?:#{1,2}[ \t].*|---)\n+/, ""), at);
    const next = addSheet(clean, at + 1, text.trim());
    const s = readDoc(next).sheets[at + 1];
    const all = next.split("\n");
    const from = all.slice(0, s.line - 1).reduce((n, l) => n + l.length + 1, 0);
    const mark = /^#{1,2}[ \t]+/.exec(all[s.line - 1])?.[0].length ?? 0;
    return { md: next, from: from + mark, to: from + all[s.line - 1].length, sheet: at + 1 };
  };
  const line1 = (value: string, name: string, about: string, like: string, text: string, group?: string): Insert => ({ value, name, about, like, group, put: () => here(text) });
  let options: Insert[] = [];
  let title = "Add something";
  if (kind === "front") {
    title = "Add a setting";
    const menu = spotsOf(clean).find((s) => s.line === 1)?.menu();
    options = (menu?.options ?? []).map((o) => ({ ...o, name: big(o.value), put: () => {
      // The empty line that asked goes.
      const next = menu!.pick(o.value).split("\n");
      const gone = next.indexOf("");
      if (gone > 0 && gone < next.indexOf("---", 1)) next.splice(gone, 1);
      const open = next.findIndex((l) => l.startsWith(`${o.value}:`));
      const from = next.slice(0, open + 1).reduce((n, l) => n + l.length + 1, 0) - 1;
      return { md: next.join("\n"), from, to: from, open: open + 1 };
    } }));
  } else if (kind === "arch") {
    title = "Add to this diagram";
    const { boxes, steps } = partsOf(block.join("\n"));
    const what = /^\s*diagram\s+(\w+)/m.exec(block.join("\n"))?.[1] ?? "architecture";
    const id = (name: string) => { for (let i = 1; ; i++) { const n = i > 1 ? `${name}${i}` : name; if (!boxes.some((b) => b.value === n)) return n; } };
    const [a, b] = [boxes[0]?.value ?? "a", boxes[1]?.value ?? "b"];
    const next = Math.max(0, ...steps.map((s) => parseInt(s.value))) + 1;
    options = what === "erd" ? [
      line1("table", "Table", "With its fields", "entity", `entity ${id("things")} "«things»" {\n  id uuid pk\n  name text\n}`),
      line1("relation", "Connection", "Between two tables", "relationship arrow one to many", `${a} -> ${b} : «has many»`),
    ] : [
      line1("box", "Box", "With a name and an icon", "node server service", `${id("box")} "«Name»" [icon: server]`),
      ...(what === "sequence" ? [] : [line1("cloud box", "Cloud service", "Click its icon to choose from AWS, Azure, Google and more", "aws azure gcp lambda", `${id("service")} "«Name»" [icon: aws-lambda]`)]),
      ...(what === "flowchart" ? [line1("decision", "Decision", "A question with two ways out", "diamond if", `${id("question")} "«Is it ready?»" [shape: diamond]`)] : []),
      ...(what === "sequence" ? [] : [line1("group", "Group", "A frame around some boxes", "cloud vpc frame boundary", `group ${id("group")} "«Name»" [icon: cloud] {\n  ${id("inside")} "Inside" [icon: server]\n}`)]),
      line1("arrow", "Arrow", "From one box to another", "connection line", `${a} -> ${b} : «What happens»`),
      line1("numbered arrow", "Arrow with a number", "One thing after the other", "step connection", `${next}. ${a} -> ${b} : «What happens»`),
      line1("dashed arrow", "Dashed arrow", "An answer, or something that happens later", "async answer", `${a} --> ${b} : «What happens»`),
    ];
  } else if (kind === "slides") {
    title = "Add to this slide";
    options = [
      ...PARTS.map(([value, name, about, like, text]): Insert => ({ value, name, about, like, example: slide(name, text), put: () => here(text) })),
      { value: "picture", name: "Your picture", about: "From your computer or a link", like: "image photo own", ask: "own" },
    ];
  } else {
    const [mine, fresh] = ["In this image", bare ? "Fill this image" : "A new image"];
    const word = (name: string, title: string, about: string, like: string): Insert => ({ value: name, name: title, about, like: `@${name} ${like}`, group: mine, put: () => {
      const usual = SETTINGS[name].usual;
      const next = here(`@${name} ${usual}`);
      return { ...next, open: line };
    } });
    options = [
      ...(sheet ? [
        ...(bare ? [] : [{ value: "use", name: "Show it another way", about: "The same words in another layout", like: "@use layout change", group: mine, ask: "layout" } as Insert]),
        ...(sheet.label ? [] : [line1("label", "Small line on top", "Above the heading, in your colour", "@label kicker category topic", "@label «Your topic»", mine)]),
        ...(sheet.button ? [] : [line1("button", "Button", "What people should do", "@button call to action cta link", "@button «Read more»", mine)]),
        ...(sheet.own.background ? [] : [word("background", "Another background", "Only for this image", "colour gradient grid photo")]),
        ...(sheet.own.sizes ? [] : [word("sizes", "Only in some sizes", "Such as a cover that is only for YouTube", "format youtube instagram")]),
        ...(sheet.media && !sheet.own.frame ? [word("frame", "Frame", "A browser or a phone around the picture", "screenshot mockup")] : []),
        ...(!sheet.block && !sheet.table && !sheet.media && !sheet.code ? [line1("point", "Point with an icon", "One more thing in a list", "bullet item list icon", "- :star: «Name»: What it means", mine)] : []),
        ...(sheet.media && !sheet.adjust ? [line1("adjust", "Light and colours", "Of the picture: contrast, warmth and more", "@adjust brightness contrast saturation warmth vignette filter", "@adjust «contrast 20»", mine)] : []),
        ...TOPS.map(([value, name, about, like, text]) => line1(value, name, about, `@add ${like}`, text, "On top of this image")),
        { value: "own on top", name: "Your picture on top", about: "A small one, such as a photo or a logo", like: "@add picture photo sticker overlay", group: "On top of this image", ask: "own", own: (src: string) => here(`@add picture "${src}" at 75 25`).md } as Insert,
      ] : []),
      ...effects.filter((e) => !["slide", "diagram"].includes(e.id)).map((e): Insert => ({ value: e.id, name: big(e.id), about: e.about.replaceAll("`", ""), like: e.like, use: e.id, group: `${fresh}: ${/^(picture|cover|side)$/.test(e.id) ? "pictures" : "words, lists and numbers"}`, example: e.example, put: () => whole(e.example) })),
      { value: "own", name: "Your picture", about: "From your computer or a link", like: "image photo upload media screenshot", group: `${fresh}: pictures`, ask: "own" },
      ...DIAGRAMS.map(([value, name, about, like, text]): Insert => ({ value, name, about, like, group: `${fresh}: diagrams`, example: text, put: () => whole(text) })),
      { value: "all slides", name: "Choose from all slides of md2slides", about: "With search and categories, or from your own deck", like: "md2slides library template presentation powerpoint", group: `${fresh}: slides`, ask: "slides" },
      ...PARTS.map(([value, name, about, like, text]): Insert => ({ value, name, about, like: `md2slides slide ${like}`, group: `${fresh}: slides`, example: slide(name, text), put: () => whole(slide(name, text)) })),
      line1("caption", "Text of the post", "What you write beside the images. It isn't on them", "description hashtags words", "```caption\n«What you want to say»\n```", "For all images"),
    ];
    // The groups stay together.
    const order = [...new Set(options.map((o) => o.group))];
    options.sort((a, b) => order.indexOf(a.group) - order.indexOf(b.group));
  }
  if (asked) {
    const words = asked.split(/\s+/);
    // A word is found by how it begins, first in the name, then in what else it is called.
    const rank = (o: Insert) => {
      const begins = (text = "", w: string) => (text.toLowerCase().match(/[\p{L}\d]+/gu) ?? []).some((x) => x.startsWith(w));
      if (words.every((w) => begins(`${o.value} ${o.name}`, w))) return 0;
      if (words.every((w) => begins(`${o.value} ${o.name} ${o.like} ${o.group}`, w))) return 1;
      return words.every((w) => begins(`${o.value} ${o.name} ${o.like} ${o.group} ${o.about}`, w)) ? 2 : 3;
    };
    const ranks = new Map(options.map((o) => [o, rank(o)]));
    const best = new Map<string | undefined, number>();
    for (const o of options) best.set(o.group, Math.min(best.get(o.group) ?? 3, ranks.get(o)!));
    options = options.filter((o) => ranks.get(o)! < 3).sort((a, b) => best.get(a.group)! - best.get(b.group)! || (a.group === b.group ? ranks.get(a)! - ranks.get(b)! : 0));
  }
  return options.length ? { title, options, clean, sheet: at, own: (src) => (kind === "slides" || (kind === "doc" && sheet && !sheet.media && !sheet.block && !sheet.items.length) ? here(`![](${src})`) : whole(mediaSheet(src))).md } : null;
}
