import { addScene, mediaScene } from "./edit.ts";
import { ARCH, APIS, DATABASES, type Ready } from "./library.ts";
import { PLACES, readFilm, type Scene } from "./film.ts";
import { partsOf, spotsOf, type Option } from "./options.ts";

/** What can be put into an empty line. `/` or `@` at its beginning asks for it, so nobody has to know how it is written. */
export interface Insert extends Option {
  /** Other words for it. */
  like?: string;
  /** A small film that shows what it looks like. */
  example?: string;
  /** The animation that shows the example, if it is not chosen by itself. */
  use?: string;
  /** The text with it, and what is then chosen in it, so that one can write at once. */
  put?(): Put;
  /** Something else has to be asked first. */
  ask?: "slides" | "own" | "animation" | "file";
  /** Its family, for the buttons above the menu. */
  only?: string;
}
export interface Put { md: string; from: number; to: number; /** The scene to show, if it is a new one. */ scene?: number; /** The line whose menu is opened next. */ open?: number }
export interface Inserts {
  title: string;
  options: Insert[];
  /** The text without what was typed to ask. */
  clean: string;
  /** The scene that the line is in, or -1. */
  scene: number;
  /** Puts a picture or a video of your own there. */
  own(src: string, length: number): string;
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
  ["cloud", "Cloud architecture", "Systems and how they talk to each other", "aws azure gcp md2arch diagram architecture system", "## How it fits together\n\n```md2arch\ndiagram architecture\ndirection right\n\nuser \"Customer\" [icon: users]\ngroup aws \"AWS Cloud\" [icon: cloud, color: #f59e0b] {\n  gate \"API Gateway\" [icon: aws-api-gateway]\n  app \"Orders\" [icon: aws-lambda]\n  db \"Order table\" [icon: aws-dynamodb]\n}\n\n1. user -> gate : Buys\n2. gate -> app\n3. app -> db : Saves\n```\n\n@say This is the whole system.\n@step 1: The customer buys something.\n@step 2: The order goes to our code.\n@step 3: And it is saved."],
  ["flowchart", "Flowchart", "Steps and decisions", "md2arch diagram workflow process decision", "## What happens next\n\n```md2arch\ndiagram flowchart\ndirection right\n\nstart \"New order\" [icon: cart, shape: pill]\npaid \"Paid?\" [shape: diamond]\npack \"Pack it\" [icon: box]\nask \"Send a reminder\" [icon: mail]\n\n1. start -> paid\n2. paid -> pack : yes\n3. paid -> ask : no\n```\n\n@say A new order comes in.\n@step 1: First, we look whether it is paid.\n@step 2: If it is, we pack it.\n@step 3: If not, the customer gets a reminder."],
  ["sequence", "Messages in order", "Who asks whom, one after the other", "md2arch sequence diagram request response api", "## Who talks to whom\n\n```md2arch\ndiagram sequence\n\nbrowser \"Browser\" [icon: browser]\nserver \"Server\" [icon: server]\ndb \"Database\" [icon: database]\n\nbrowser -> server : Sign in\nserver -> db : Is it right?\ndb --> server : Yes\nserver --> browser : A cookie\n```\n\n@say The browser asks, the server looks into the database, and then it answers."],
  ["tables", "Database tables", "Tables, their fields and what connects them", "md2arch erd entity relationship schema sql md2db", "## What we save\n\n```md2arch\ndiagram erd\n\nentity customers \"customers\" {\n  id uuid pk\n  email text\n}\nentity orders \"orders\" {\n  id uuid pk\n  customer_id uuid fk\n  total numeric\n}\ncustomers -> orders : has many\n```\n\n@say One customer can have many orders."],
];
const slide = (name: string, text: string) => `## ${name}\n\n\`\`\`md2slides\n# ${name === "Note" ? "Before you begin" : "The title of the slide"}\n\n${text}\n\`\`\`\n\n@say What the voice says about this slide.`;
const isBare = (s: Scene) => !s.text && !s.items.length && !s.beats.length && !s.block && !s.code && !s.table && !s.quote && !s.number && !s.columns && !s.media && !s.ref;
const big = (s: string) => s[0].toUpperCase() + s.slice(1);

/** What a line belongs to: the settings, a block of another app, code, or the film itself. */
function placeIn(lines: string[], line: number): { kind: "front" | "arch" | "slides" | "code" | "film"; block: string[] } {
  let i = 0;
  if (/^---\s*$/.test(lines[0])) {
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
  return { kind: "film", block: [] };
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
  const here = (text: string, scene?: number): Put => {
    const [a, b] = [text.indexOf("«"), text.indexOf("»")];
    const bare = text.replace(/[«»]/g, "");
    return { md: clean.slice(0, start) + bare + clean.slice(start), from: start + (a < 0 ? bare.length : a), to: start + (a < 0 ? bare.length : b - 1), scene };
  };
  const film = readFilm(clean);
  const scene = film.scenes.findLast((s) => s.line <= line);
  const at = scene?.id ?? -1;
  const bare = !!scene && isBare(scene);
  /** A scene behind this one, or in it if it has only a heading so far. */
  const whole = (text: string): Put => {
    if (bare) return here(text.trim().replace(/^(?:#{1,2}[ \t].*|---)\n+/, ""), at);
    const next = addScene(clean, at + 1, text.trim());
    const s = readFilm(next).scenes[at + 1];
    const all = next.split("\n");
    const from = all.slice(0, s.line - 1).reduce((n, l) => n + l.length + 1, 0);
    const mark = /^#{1,2}[ \t]+/.exec(all[s.line - 1])?.[0].length ?? 0;
    return { md: next, from: from + mark, to: from + all[s.line - 1].length, scene: at + 1 };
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
      line1("numbered arrow", "Arrow with a number", `The camera follows it with \`@step ${next}: …\``, "step connection", `${next}. ${a} -> ${b} : «What happens»`),
      line1("dashed arrow", "Dashed arrow", "An answer, or something that happens later", "async answer", `${a} --> ${b} : «What happens»`),
    ];
  } else if (kind === "slides") {
    title = "Add to this slide";
    options = [
      ...PARTS.map(([value, name, about, like, text]): Insert => ({ value, name, about, like, example: slide(name, text), put: () => here(text) })),
      { value: "picture", name: "Your picture or video", about: "From your computer or a link", like: "image photo own", ask: "own" },
    ];
  } else {
    const parts = scene?.block?.app === "arch" ? partsOf(scene.block.md) : undefined;
    const box = parts?.boxes[0]?.value ?? (scene?.media ? Object.keys(PLACES)[0] : scene?.block ? "1" : "");
    const scenes = (r: Ready, group: string, only: string): Insert => ({ value: r.value, name: r.name, about: r.about, like: `${r.like} ${r.group}`, group, only, example: r.text, put: () => whole(r.text) });
    const onTop = (group: string): Insert[] => [
      line1("text", "Text on top", "Wherever you want it, for as long as you want", "@add overlay title caption", "@add text \"«Your text»\" at 50 20", group),
      line1("label", "Label", "Words on a colour", "@add overlay badge tag", "@add label \"«New»\" at 80 15", group),
      line1("on-arrow", "Arrow", "Points at something", "@add overlay line", "@add arrow at 30 70 to «50 50»", group),
      line1("on-icon", "Icon", "One of 1,500", "@add overlay symbol sticker", "@add icon «star» at 85 20", group),
      line1("camera", "Zoom or move the camera", "Slowly, for the whole scene", "@camera pan zoom in out ken burns", "@camera «zoom in»", group),
      line1("enter", "Transition", "How this scene comes in", "@enter fade slide push wipe dissolve", "@enter «fade»", group),
      line1("adjust", "Light and colours", "Brighter, warmer, with darker corners", "@adjust brightness contrast saturation color grade", "@adjust «contrast 20, warmth 10»", group),
    ];
    const [voice, fresh] = ["In this scene", bare ? "Fill this scene" : "A new scene"];
    options = [
      ...(scene ? [
        line1("say", "Say something", "The voice says it, and it is in the subtitles", "@say speak voice text narrator", "@say «What the voice says»", voice),
        ...(box ? [line1("show", "Look closer", scene.media ? "The camera goes to a part of the picture" : scene.block?.app === "slides" ? "The camera goes to a block of the slide" : "The camera goes to a box of the diagram", "@show zoom camera", `@show ${box}: «What the voice says»`, voice), line1("all", "Look at all of it", "The camera goes back", "@all zoom out camera", "@all: «What the voice says»", voice)] : []),
        ...(parts?.steps.length ? [line1("step", "Follow an arrow", "The camera goes along an arrow with a number", "@step camera", `@step ${parts.steps[0].value}: «What the voice says»`, voice)] : []),
        line1("wait", "Pause", "Nobody speaks for a moment", "@wait silence seconds", "@wait «1»", voice),
        ...(bare ? [] : [{ value: "use", name: "Show it another way", about: "The same scene in another animation", like: "@use animation effect change", group: voice, ask: "animation" } as Insert]),
        ...(!scene.block && !scene.table && !scene.media && !scene.code ? [line1("point", "Point with an icon", "One more thing in a list", "bullet item list icon", "- :star: «Name»: What it means", voice)] : []),
      ] : []),
      { value: "file", name: "From a Markdown or an OpenAPI file", about: "Choose diagrams, tables, API calls and more that are in it already", like: "md file import readme docs openapi yaml mermaid dbml", group: `${fresh}: your files`, only: "Your files", ask: "file" },
      { value: "own", name: "Your picture or video", about: "From your computer or a link, or record your screen", like: "image photo upload media screen recording", group: `${fresh}: your files`, only: "Your files", ask: "own" },
      ...DIAGRAMS.map(([value, name, about, like, text]): Insert => ({ value, name, about, like, group: `${fresh}: diagrams of md2arch`, only: "Diagrams", example: text, put: () => whole(text) })),
      ...ARCH.map((r) => scenes(r, `${fresh}: ${/^(AWS|Azure|Google Cloud|Kubernetes)$/.test(r.group) ? r.group : "more diagrams"}`, "Diagrams")),
      ...APIS.map((r) => scenes(r, `${fresh}: API calls, as in md2api`, "API")),
      ...DATABASES.map((r) => scenes(r, `${fresh}: databases, as in md2db`, "Databases")),
      { value: "all slides", name: "Choose from all slides of md2slides", about: "With search and categories, or from your own deck", like: "md2slides library template presentation powerpoint", group: `${fresh}: slides`, only: "Slides", ask: "slides" },
      ...PARTS.map(([value, name, about, like, text]): Insert => ({ value, name, about, like: `md2slides slide ${like}`, group: `${fresh}: slides`, only: "Slides", example: slide(name, text), put: () => whole(slide(name, text)) })),
      ...effects.filter((e) => e.example && !["slide", "diagram", "api"].includes(e.id)).map((e): Insert => ({ value: e.id, name: big(e.id), about: e.about.replaceAll("`", ""), like: e.like, use: e.id, group: `${fresh}: effects`, only: "Effects", example: e.example, put: () => whole(e.example) })),
      ...(scene ? onTop(voice.replace("In this scene", "On this scene")) : []),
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
  return options.length ? { title, options, clean, scene: at, own: (src, length) => (kind === "slides" ? here(`![](${src})`) : whole(mediaScene(src, length))).md } : null;
}
