/* The named styles of a diagram: `style: dark-glow` in the block, or `diagrams: dark-glow`
   at the top of the file. A style says how things look and how they are laid out. A block without one
   is drawn the plain way. */

export type Role = "app" | "data" | "message" | "person" | "guard";
export type CardLook = "side" | "top" | "bare" | "plain" | "pill" | "circle";

export interface Look {
  name: string;
  /* what it is for, in a few words */
  about: string;
  card: CardLook;
  /* the colour behind everything, with room around the drawing */
  ground?: string;
  pad: number;
  ink: string;
  muted: string;
  font?: "hand" | "round" | "narrow";
  title: { at: "start" | "middle" | "plate"; size: number };
  /* groups: colours one after another, and what stands at their top */
  colors: string[];
  head: number;
  roles: Record<Role, string>;
  wire: { color: string; width: number; open?: boolean; bySource?: boolean; space?: number; round?: number };
  /* cards are all as large as the largest */
  even: boolean;
  gap: number;
  /* groups stand under one another, unless the block says `direction right` */
  down?: boolean;
  /* what is in a group stands in a column */
  stack?: boolean;
  /* a long chain turns after so many boxes */
  snake?: number;
  /* other sizes for the letters */
  sizes?: Partial<typeof BASE>;
  lines?: Partial<typeof LINES>;
}

const BASE = { label: 13, note: 10.5, head: 13, small: 10.5, step: 10.5 };
const LINES = { label: 15.5, note: 13 };
export const FONT = { ...BASE };
export const LINE = { ...LINES };

const same = (color: string): Record<Role, string> => ({ app: color, data: color, message: color, person: color, guard: color });

export const PLAIN: Look = {
  name: "", about: "", card: "side", pad: 4, ink: "#111827", muted: "#4b5563", title: { at: "start", size: 17 },
  colors: ["#475569"], head: 30, roles: same("#1d4ed8"), wire: { color: "#545b64", width: 1.4 }, even: false, gap: 14,
};

export const LOOKS: Record<string, Look> = {
  "client-clean": {
    name: "Client Clean", about: "Proposals and solution designs", card: "side", pad: 6, ink: "#10264b", muted: "#5b6b84", title: { at: "start", size: 20 },
    colors: ["#2563eb", "#4f5bd5", "#0891b2", "#2563eb"], head: 34, roles: { ...same("#2563eb"), data: "#0f8a6c" }, wire: { color: "#3f4f68", width: 1.3 }, even: true, gap: 18,
  },
  "aws-frames": {
    name: "AWS Frames", about: "Cloud architecture, for engineers", card: "bare", pad: 6, ink: "#16191f", muted: "#545b64", title: { at: "start", size: 20 },
    colors: ["#cd2264", "#5a6b86", "#0e8a93", "#7c3aed"], head: 30, roles: { app: "#ed7100", data: "#2e6fd0", message: "#d6246e", person: "#16191f", guard: "#cf2f3f" }, wire: { color: "#16191f", width: 1.3 }, even: false, gap: 30,
    sizes: { label: 12 }, lines: { label: 14.5 },
  },
  "dark-glow": {
    name: "Dark Glow", about: "Talks, videos and developer pages", card: "top", ground: "#070b16", pad: 26, ink: "#f4f7ff", muted: "#93a0b8", title: { at: "start", size: 23 },
    colors: ["#38d5f0", "#a78bfa", "#4ade9b", "#fbb040", "#fb7185"], head: 46, roles: { app: "#a78bfa", data: "#4ade9b", message: "#fbb040", person: "#38d5f0", guard: "#fb7185" }, wire: { color: "#a78bfa", width: 1.8, bySource: true }, even: true, gap: 20, stack: true,
  },
  "hand-sketch": {
    name: "Hand Sketch", about: "Blog posts, workshops and first ideas", card: "top", ground: "#fffdf5", pad: 26, ink: "#1f2430", muted: "#4b5161", font: "hand", title: { at: "middle", size: 34 },
    colors: ["#3f4655"], head: 36, roles: { app: "#bcdcfb", data: "#bfe6c4", message: "#ffc9d6", person: "#ffe680", guard: "#ffd3a8" }, wire: { color: "#1f2430", width: 1.8, open: true }, even: true, gap: 28,
    sizes: { label: 19, note: 15, head: 20, small: 16, step: 15 }, lines: { label: 20, note: 16 },
  },
  "colour-bands": {
    name: "Colour Bands", about: "An overview for managers", card: "top", pad: 6, ink: "#12233d", muted: "#4b5b73", title: { at: "middle", size: 23 },
    colors: ["#1d56b4", "#6b3fa8", "#0a7a66", "#b0500c", "#a92f56", "#0e7490"], head: 40, roles: same("#1d56b4"), wire: { color: "#12233d", width: 1.5 }, even: true, gap: 16, down: true,
  },
  "mono-line": {
    name: "Mono Line", about: "Papers, books and print", card: "plain", pad: 6, ink: "#111111", muted: "#555555", title: { at: "start", size: 21 },
    colors: ["#8a8a8a"], head: 34, roles: same("#111111"), wire: { color: "#111111", width: 1.2 }, even: true, gap: 22, stack: true,
  },
  blueprint: {
    name: "Blueprint", about: "Networks, sites and infrastructure plans", card: "top", ground: "#0b3166", pad: 30, ink: "#ffffff", muted: "#b9d4f3", font: "narrow", title: { at: "plate", size: 17 },
    colors: ["#7fb4ea"], head: 26, roles: same("#ffffff"), wire: { color: "#ffffff", width: 1.2, open: true, round: 5 }, even: true, gap: 22,
    sizes: { label: 14.5, note: 12, head: 13, small: 12.5, step: 12 }, lines: { label: 17, note: 14 },
  },
  "pastel-flow": {
    name: "Pastel Flow", about: "Onboarding, journeys and start-up decks", card: "pill", ground: "#f7f4ff", pad: 34, ink: "#2b1f52", muted: "#6a5f8e", font: "round", title: { at: "middle", size: 25 },
    colors: ["#b9a4f5"], head: 32, roles: { app: "#c5e4ff", data: "#b8f0db", message: "#ffe79b", person: "#ddd0ff", guard: "#ffcdb8" }, wire: { color: "#4b2e83", width: 2.2, open: true, space: 5, round: 12 }, even: true, gap: 54, snake: 3,
    sizes: { small: 12 },
  },
  "swim-lanes": {
    name: "Swim Lanes", about: "A process that several teams share", card: "plain", pad: 6, ink: "#12233d", muted: "#4b5b73", title: { at: "middle", size: 20 },
    colors: ["#2262bf", "#0a8070", "#7443b8", "#c0561a", "#a92f56", "#0e7490"], head: 34, roles: same("#2262bf"), wire: { color: "#2f3b4f", width: 1.3 }, even: true, gap: 34, down: true,
  },
  "icon-story": {
    name: "Icon Story", about: "Social posts, lessons and explaining to anyone", card: "circle", ground: "#f5f8fb", pad: 26, ink: "#14264a", muted: "#5b6b84", font: "round", title: { at: "middle", size: 26 },
    colors: ["#2f6fed", "#0e9f7e", "#7c5cf0", "#e0811a"], head: 32, roles: same("#2f6fed"), wire: { color: "#aab8cd", width: 4, open: true, space: 8, round: 14 }, even: true, gap: 40, down: true, snake: 3,
    sizes: { label: 14.5, note: 11.5, head: 14, small: 12.5, step: 11.5 }, lines: { label: 18, note: 14.5 },
  },
};
export const LOOK_NAMES = Object.keys(LOOKS);

/* A style by its name, however it is written: "Dark Glow", dark-glow, color-bands. */
export const lookNamed = (name = "") => {
  const key = name.trim().toLowerCase().replace(/[\s_]+/g, "-").replace(/^color-/, "colour-");
  return Object.hasOwn(LOOKS, key) ? key : "";
};
const LINE_OF = /^\s*style(?:\s*:\s*|\s+)"?([A-Za-z][\w -]*?)"?\s*(?:#.*)?$/;
/* The style that a line of a block names, if it is such a line. */
export const lookIn = (line: string) => lookNamed(LINE_OF.exec(line)?.[1]);
export const lookOf = (source: string) => source.split(/\r?\n/).map(lookIn).find(Boolean) || "";

/* A block gets the style of its file, when it has none of its own. At its end, so that a mistake still names the right line. */
export const withLook = (source: string, name = "") => (lookNamed(name) && !lookOf(source) ? `${source}\nstyle: ${lookNamed(name)}` : source);

/* The style of the diagram that is being drawn. Drawing is one step without waiting, so there is only ever one. */
export let look = PLAIN;
export function wear(name = "") {
  look = Object.hasOwn(LOOKS, name) ? LOOKS[name] : PLAIN;
  Object.assign(FONT, BASE, look.sizes);
  Object.assign(LINE, LINES, look.lines);
}

/* ── colours ── */

const parts = (hex: string) => (hex.length === 4 ? hex.slice(1).replace(/./g, "$&$&") : hex.slice(1)).match(/../g)!.map((v) => parseInt(v, 16));
export const mix = (a: string, b: string, t: number) => {
  const [p, q] = [parts(a), parts(b)];
  return `#${p.map((v, i) => Math.round(v + (q[i] - v) * t).toString(16).padStart(2, "0")).join("")}`;
};
export const bright = (hex: string) => { const [r, g, b] = parts(hex); return (r * 0.299 + g * 0.587 + b * 0.114) / 255; };
/* A colour that somebody wrote, so that it can be seen on this ground. */
export function tone(hex: string) {
  let out = hex;
  if (look.ground && bright(look.ground) < 0.4) while (bright(out) < 0.58) out = mix(out, "#ffffff", 0.2);
  return out;
}

/* ── what an icon stands for ── */

const ROLES: [Role, RegExp][] = [
  ["person", /^(users?|people|building)$/],
  ["guard", /shield|key|lock|cognito|iam|kms|waf|secret|certificate|firewall|security|card|vault|alert|stripe|auth0/],
  ["message", /queue|sqs|sns|ses$|mail|bell|event|kinesis|kafka|msk|mq|rabbit|bus|pubsub|integration|webhook|step-functions|logic-apps/],
  ["data", /database|storage|s3|sql|db|aurora|rds|redis|mongo|elasticache|dynamo|redshift|bigquery|spanner|efs|ebs|glue|athena|opensearch|elastic|postgres|mysql|maria|clickhouse|cassandra|neo4j|folder|file|document|pvc?$|layers|search|snowflake|supabase/],
];
export const roleOf = (icon = ""): Role => ROLES.find(([, words]) => words.test(icon))?.[0] ?? "app";

/* The simple sign for a cloud's service, where its coloured one would not fit the style. */
const SIGNS: [RegExp, string][] = [
  [/lambda|functions?$|serverless|cloud-run/, "function"], [/s3|storage|efs|ebs|glue|pvc?$/, "storage"], [/sql|db|aurora|rds|redis|elasticache|redshift|bigquery|spanner|databases/, "database"],
  [/sqs|mq|msk|kinesis|bus|queue/, "queue"], [/sns/, "bell"], [/ses$/, "mail"], [/event|step-functions|logic-apps|workflow|pipeline|integration/, "workflow"],
  [/cloudfront|front-door|cdn|route53|dns|static-web/, "browser"], [/waf|firewall|shield|security/, "shield"], [/cognito|iam|serviceaccount/, "user"], [/kms|secret|vault|certificate/, "key"],
  [/gateway|elb|balancer|vpc|vnet|subnet|networking|ingress|service$|apigee|api-management/, "network"], [/bedrock|openai|vertex/, "ai"], [/cloudwatch|monitor|insights|observability|analytics|cloudtrail|athena/, "chart"],
  [/search/, "search"], [/config|systems-manager|cloudformation|auto-scaling|hpa/, "settings"], [/ecr|registry|pod|job|ecs|fargate|eks|gke|aks|container|deployment|set$|namespace/, "box"], [/ec2|vm|compute|batch|app-service/, "server"],
];
export const signFor = (icon: string) => SIGNS.find(([words]) => words.test(icon))?.[1] ?? "cloud";
