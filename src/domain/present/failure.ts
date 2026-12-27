import type { Diagram, DiagramNode } from "@/domain/dsl/types";
import { remarksIn } from "./moments";
import { CLIENT, POLLS, roleOf, SERVICE, words } from "./traffic";

/**
 * What stops, what waits and what still works when some boxes of a diagram are off. It is worked out from the arrows, by
 * rules that are few enough to be explained:
 *
 * 1. An arrow says who needs whom: what calls something that is off stops too, and so does what calls that.
 * 2. A queue, topic or stream between two boxes keeps them apart: messages wait in it until its reader is back.
 * 3. Without a cache or a replica it is slower, and does not stop. A cache still has what it stored.
 * 4. A load balancer goes on with the copies that are left. So does what reads the same queue.
 * 5. Users, gateways, web pages and decisions lose only the part that is off.
 * 6. A dashed arrow is optional, and so is what only watches, such as logs. Messages for a queue are missed, though.
 * 7. `@down cache: stops. …` beside the diagram says it where the arrows cannot.
 */
export type State = "off" | "stopped" | "waiting" | "degraded" | "idle" | "works";
export interface Effect {
  state: State;
  /** Why, in one sentence. */
  why: string;
}
export interface Box {
  id: string;
  /** Its name, with the small text where two boxes have the same one. */
  label: string;
  name: string;
  role: Role;
  /** How many of it run at least. */
  copies: number;
}
export interface Effects {
  boxes: Record<string, Effect>;
  /** By the number of the connection in the diagram. */
  arrows: Record<number, Effect>;
}

type Role = "client" | "balancer" | "front" | "decision" | "queue" | "cdn" | "cache" | "replica" | "store" | "watch" | "service";
/** One box needs, reads or is told something by another. An arrow to a group is one for each of its first boxes. */
interface Link {
  edge: number;
  /** `call`: from needs to. `read`: to takes messages from from. `bring`: from gives something to a user. */
  kind: "call" | "read" | "bring";
  from: string;
  to: string;
  optional: boolean;
  /** `60%`: one of several ways a request can go. */
  share: boolean;
}
/** What the author wrote about a box that is down. */
interface Told {
  effect?: "stops" | "slower" | "works";
  text: string;
}
export interface Needs {
  boxes: Box[];
  links: Link[];
  told: Map<string, Told>;
  /** The boxes in each group, also in the groups inside it. */
  inside: Map<string, string[]>;
  arrows: { from: string; to: string }[];
}

const WATCH = /\b(cloudwatch|monitoring|metrics|prometheus|grafana|datadog|sentry|logging|logs|opentelemetry|x ray|analytics)\b/;
const EVENTS = /\b(sns|eventbridge|event (?:bus|grid)|topics?|streams?|nats|message (?:bus|broker))\b/;
const CDN = /\b(cdn|cloudfront|fastly|akamai|front door)\b/;
const CACHE = /\b(cached?|caches|redis|valkey|memcached|elasticache|memorystore|varnish)\b/;
const REPLICA = /\b(replica|standby|failover)\b/;
const STORE = /\b(db|databases?|postgres(?:ql)?|mysql|mariadb|sqlite|aurora|rds|dynamo(?:db)?|mongo(?:db)?|cassandra|scylla|cosmos ?db|spanner|firestore|bigtable|bigquery|redshift|snowflake|clickhouse|elasticsearch|opensearch|s3|storage|buckets?|efs|ebs|disks?|warehouse|supabase|d1|r2|kv)\b/;
const PERSON = /\b(users?|mobile|desktop|web)\b/;
const FRONT = /\b(gateway|ingress|proxy|nginx|waf|dns|route 53|front ?end|web ?(?:app|site|page)|nextjs|react|vue|angular|svelte)\b/;

function kindOf(n: DiagramNode, starts: boolean): Role {
  const icon = words({ icon: n.icon, label: "", id: "" });
  const all = words(n);
  // What the icon says counts more than the name: a "Cache warmer" on Lambda is a service.
  const does = SERVICE.test(all) || !!n.traffic?.handles || !!n.traffic?.scale;
  const is = (what: RegExp) => what.test(icon) || (what.test(all) && !does);
  if (n.traffic?.sends) return "client";
  if (!does && (/\busers?\b/.test(icon) || (CLIENT.test(words({ label: n.label, id: n.id })) && (!n.icon || PERSON.test(icon)) && !/\b(api|services?|gateway)\b/.test(all) && !is(STORE)) || (starts && PERSON.test(icon)))) return "client";
  if (n.shape === "diamond") return "decision";
  const role = roleOf(n, n.traffic ?? {});
  if (role === "balancer" || role === "queue") return role;
  if (is(EVENTS) && !does) return "queue";
  if (is(WATCH)) return "watch";
  if (is(CDN)) return "cdn";
  if (is(REPLICA)) return "replica";
  if (is(CACHE)) return "cache";
  if (n.shape === "cylinder" || is(STORE)) return "store";
  if (is(FRONT)) return "front";
  return "service";
}

/** `x3`, `3 copies` or `scale: 3-10`. */
function copiesOf(n: DiagramNode): number {
  const m = /(?:^|[\s(])[x×]\s?(\d{1,4})(?=[\s),.]|$)|\b(\d{1,4})\s(?:copies|replicas|instances|nodes|pods|tasks)\b/i.exec(`${n.label} ${n.note ?? ""}`);
  return Math.max(1, n.traffic?.scale?.[0] ?? Number(m?.[1] ?? m?.[2] ?? 1));
}

/** Who needs whom. `notes` is the text around the diagram. */
export function needsOf(diagram: Diagram, notes = ""): Needs {
  const none = { boxes: [], links: [], told: new Map(), inside: new Map(), arrows: [] };
  if (diagram.kind !== "architecture") return none;
  const inside = new Map<string, string[]>(diagram.groups.map((g) => [g.id, []]));
  const parentOf = new Map(diagram.groups.map((g) => [g.id, g.parent]));
  for (const n of diagram.nodes) {
    // A group that is closed by mistake inside itself must not go round forever.
    const seen = new Set<string>();
    for (let g = n.parent; g && !seen.has(g); g = parentOf.get(g)) {
      seen.add(g);
      inside.get(g)?.push(n.id);
    }
  }
  const nodes: DiagramNode[] = [
    ...diagram.nodes.filter((n) => n.shape !== "text" || diagram.edges.some((e) => e.from === n.id || e.to === n.id)),
    // An empty group is a box like any other.
    ...diagram.groups.filter((g) => !inside.get(g.id)!.length && !diagram.groups.some((c) => c.parent === g.id)).map((g): DiagramNode => ({ id: g.id, label: g.label, icon: g.icon, shape: "box" })),
  ];
  const boxes = new Map<string, Box>(nodes.map((n) => [n.id, { id: n.id, label: n.note && nodes.some((o) => o !== n && o.label === n.label) ? `${n.label} (${n.note.split("\n")[0]})` : n.label, name: n.label, role: kindOf(n, !diagram.edges.some((e) => e.to === n.id)), copies: copiesOf(n) }]));
  const role = (id: string) => boxes.get(id)!.role;

  /** An arrow to a group arrives at what is first in it, and one from a group leaves from what is last in it. */
  const ends = (id: string, end: "from" | "to") => {
    const own = inside.get(id);
    if (!own?.length) return boxes.has(id) ? [id] : [];
    const here = own.filter((b) => boxes.has(b));
    const free = here.filter((b) => !diagram.edges.some((e) => (end === "to" ? e.to : e.from) === b && here.includes(end === "to" ? e.from : e.to)));
    // Databases are not what calls from there, if anything else is.
    const calls = here.filter((b) => !["store", "cache", "replica"].includes(role(b)) && !diagram.edges.some((e) => e.from === b && here.includes(e.to) && !["store", "cache", "replica"].includes(role(e.to))));
    return end === "from" && calls.length ? calls : free.length ? free : here.slice(0, 1);
  };
  const links: Link[] = diagram.edges.flatMap((e, edge) => {
    if (e.from === e.to || inside.get(e.from)?.includes(e.to) || inside.get(e.to)?.includes(e.from)) return [];
    return ends(e.from, "from").flatMap((from) => ends(e.to, "to").flatMap((to): Link[] => {
      const link = { edge, from, to, optional: e.dashed && role(from) !== "decision", share: /\d\s*%/.test(e.label ?? "") };
      if (role(from) === "queue") return [{ ...link, kind: "read" }];
      if (role(to) === "queue") return [POLLS.test(e.label ?? "") ? { ...link, kind: "read", from: to, to: from } : { ...link, kind: "call" }];
      const back = diagram.edges.some((o) => o.from === e.to && o.to === e.from && (e.dashed ? !o.dashed : role(to) === "client"));
      // An answer to a call the other way says nothing new.
      if (back) return [];
      if (role(to) === "client" && role(from) !== "client") return [{ ...link, kind: "bring" }];
      return [{ ...link, kind: "call", optional: link.optional || role(to) === "watch" }];
    }));
  });

  const told = new Map<string, Told>();
  for (const r of remarksIn(notes).remarks) {
    if (r.kind !== "down") continue;
    const name = r.about!.trim().toLowerCase();
    const box = [...boxes.values()].find((b) => b.id.toLowerCase() === name) ?? [...boxes.values()].find((b) => b.name.toLowerCase() === name);
    if (!box) continue;
    const m = /^(stops|slower|works)(?:[.,:;]\s*|$)/i.exec(r.text);
    const text = r.text.slice(m?.[0].length ?? 0);
    told.set(box.id, { ...(m && { effect: m[1].toLowerCase() as Told["effect"] }), text: text && text[0].toUpperCase() + text.slice(1) });
  }
  return { boxes: [...boxes.values()], links, told, inside, arrows: diagram.edges.map(({ from, to }) => ({ from, to })) };
}

export const canFail = (needs: Needs) => needs.links.some((l) => l.kind !== "bring");

const list = (names: string[]) => (names.length < 2 ? names.join("") : `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`);
/** "API 1" and "API 2", or "API A" and "API B", are copies of one thing. */
const same = (label: string) => label.toLowerCase().replace(/[\s_#-]*(\d+|\b[a-z])$/, "").trim();

/** 0 works, 1 in part or slower, 2 not at all. */
type Harm = 0 | 1 | 2;
const count = <T>(all: T[], what: (x: T) => boolean) => all.filter(what).length;

/** What happens to everything else while these boxes are off. */
export function effectsOf({ boxes, links, told, arrows }: Needs, off: ReadonlySet<string>): Effects {
  const by = new Map(boxes.map((b) => [b.id, b]));
  const name = (id: string) => by.get(id)!.label;
  const names = (ids: string[]) => list([...new Set(ids.map(name))]);
  const role = (id: string) => by.get(id)!.role;
  const harm = new Map<string, Harm>(boxes.map((b) => [b.id, off.has(b.id) ? 2 : 0]));
  const why = new Map<string, string>();
  const down = (id: string) => harm.get(id) === 2;
  const has = (ids: string[]) => `${names(ids)}, which ${ids.length > 1 ? "do not answer" : off.has(ids[0]) ? "is off" : "has stopped"}`;
  const is = (ids: string[]) => `${names(ids)} ${ids.length > 1 ? "do not answer" : off.has(ids[0]) ? "is off" : "has stopped"}`;
  const calls = new Map(boxes.map((b) => [b.id, links.filter((l) => l.kind === "call" && l.from === b.id)]));
  const twin = (l: Link, all: Link[]) => all.find((o) => o.to !== l.to && !down(o.to) && same(by.get(o.to)!.name) === same(by.get(l.to)!.name) && role(o.to) === role(l.to));

  /** What it means for a box that this call finds nobody, or only half of what it needs. */
  const hit = (l: Link): Harm => {
    if (!harm.get(l.to)) return 0;
    if (down(l.to)) {
      const own = told.get(l.to)?.effect;
      if (own) return own === "stops" ? 2 : own === "slower" ? 1 : 0;
    }
    if (role(l.to) === "queue") return l.optional ? 1 : 2;
    if (l.optional) return 0;
    if (!down(l.to) || ["cache", "replica"].includes(role(l.to))) return 1;
    // The replica has the same data.
    return role(l.to) === "store" && calls.get(l.from)!.some((o) => role(o.to) === "replica" && !down(o.to)) ? 1 : 2;
  };

  const look = (b: Box): [Harm, string] => {
    const all = calls.get(b.id)!;
    const ways = [...new Set(all.map((l) => l.edge))].map((edge) => {
      const set = all.filter((l) => l.edge === edge);
      const equal = b.role === "balancer" ? all : set;
      const hits = set.map((l) => (down(l.to) && twin(l, equal) ? 0 : hit(l)));
      return { set, hits, harm: (hits.every((h) => h === 2) ? 2 : hits.some(Boolean) ? 1 : 0) as Harm };
    });
    /** It only sends each request one way or another. */
    const routes = ["client", "balancer", "decision"].includes(b.role);
    const stops = ways.filter((w) => w.harm === 2);
    const lost = ways.flatMap((w) => w.set.filter((_, i) => w.hits[i] === 2)).map((l) => l.to);
    const gone = all.filter((l) => down(l.to));
    const without = [...new Set(gone.map((l) => l.to))];
    if (b.role === "queue" || b.role === "store" || b.role === "watch" || b.role === "replica") return [0, without.length ? `Goes on without ${names(without)}.` : ""];
    if (b.role === "cache" || b.role === "cdn") return stops.length ? [1, `${is(lost)}. It still gives out what it has stored.`] : ways.some((w) => w.harm) ? [1, `${names(all.filter((l) => harm.get(l.to)).map((l) => l.to))} runs only in part.`] : [0, ""];

    // All it does is to put messages into queues, and none is left.
    if (all.length && all.every((l) => role(l.to) === "queue" && down(l.to) && hit(l))) return [2, `Has nowhere to put its messages: ${is(without)}.`];
    if (stops.length) {
      const needed = ways.filter((w) => w.set.some((l) => !l.optional));
      const alive = needed.filter((w) => w.harm < 2);
      const part = (w: (typeof ways)[number]) => routes || w.set.every((l) => l.share) || (b.role === "front" && w.set.every((l) => !["store", "queue"].includes(role(l.to))));
      const goesOn = alive.flatMap((w) => w.set).filter((l) => !down(l.to) && (routes || !["cache", "store", "queue"].includes(role(l.to)) || l.share)).map((l) => l.to);
      if (goesOn.length && stops.every(part)) return [1, `What goes to ${names(lost)} fails. ${names(goesOn)} can still be reached.`];
      return [2, `Needs ${has([...new Set(stops.flatMap((w) => w.set.map((l) => l.to)))])}.`];
    }
    if (ways.some((w) => w.harm)) {
      const soft = all.filter((l) => hit(l) && !(down(l.to) && twin(l, all)));
      const [first] = soft.filter((l) => down(l.to));
      if (!first) return [1, `Needs ${names(soft.map((l) => l.to))}, which ${new Set(soft.map((l) => l.to)).size > 1 ? "are slower or run" : "is slower or runs"} only in part.`];
      const out = [...new Set(soft.filter((l) => down(l.to)).map((l) => l.to))];
      if (soft.some((l) => l.to === first.to && role(l.to) === "queue")) return [1, `Goes on, but cannot put messages into ${names(out)}.`];
      if (lost.length) return [1, `What goes to ${names(lost)} fails. The rest goes on.`];
      const spare = role(first.to) === "store" && !told.get(first.to)?.effect && all.find((l) => role(l.to) === "replica" && !down(l.to));
      return [1, spare ? `${is([first.to])}. ${name(spare.to)} can still answer.` : `Goes on without ${names(out)}, but slower.`];
    }
    const over = gone.map((l) => twin(l, all)).filter((l) => !!l);
    if (over.length) return [0, `${names(over.map((l) => l.to))} ${new Set(over.map((l) => l.to)).size > 1 ? "take" : "takes"} over for ${names(without)}.`];
    return [0, without.length ? `Goes on without ${names(without)}.` : ""];
  };
  // Harm only grows, so this ends, also where arrows go in a circle.
  for (let changed = true; changed; ) {
    changed = false;
    for (const b of boxes) {
      if (off.has(b.id)) continue;
      const [now, text] = look(b);
      why.set(b.id, text);
      if (now > harm.get(b.id)!) {
        harm.set(b.id, now);
        changed = true;
      }
    }
  }

  /** What requests and messages get to, from where they start. */
  const reach = (stopped: (id: string) => boolean) => {
    const seen = new Set(boxes.filter((b) => !links.some((l) => l.to === b.id)).map((b) => b.id));
    for (const id of seen) {
      // Without a cache, what was behind it is asked directly.
      if (stopped(id) && !(role(id) === "cache" && off.has(id))) continue;
      for (const l of links) if (l.from === id) seen.add(l.to);
    }
    return seen;
  };
  const before = reach(() => false);
  const now = reach(down);
  const idle = (id: string) => before.has(id) && !now.has(id) && !down(id);

  const result: Effects = { boxes: {}, arrows: {} };
  const set = (id: string, state: State, text: string) => (result.boxes[id] = { state, why: text });
  for (const b of boxes) {
    const { id } = b;
    if (off.has(id)) {
      set(id, "off", told.get(id)?.text || (b.copies > 1 ? `${b.copies === 2 ? "Both" : `All ${b.copies}`} copies are off. If only one of them fails, the other${b.copies === 2 ? " goes" : "s go"} on.` : "Switched off."));
      continue;
    }
    if (b.role === "queue") {
      const readers = links.filter((l) => l.kind === "read" && l.from === id);
      const stuck = readers.filter((l) => down(l.to) && !twin(l, readers));
      if (stuck.length) {
        const late = [...new Set(stuck.map((l) => l.to))];
        const rest = readers.filter((l) => !down(l.to)).map((l) => l.to);
        set(id, "waiting", rest.length ? `Messages for ${names(late)} wait here. ${names(rest)} can still read.` : `Messages wait here for ${names(late)}.`);
        continue;
      }
      const spare = readers.filter((l) => down(l.to)).map((l) => twin(l, readers)!);
      if (spare.length) why.set(id, `${names(spare.map((l) => l.to))} ${new Set(spare.map((l) => l.to)).size > 1 ? "read" : "reads"} what ${names(readers.filter((l) => down(l.to)).map((l) => l.to))} would have read.`);
    }
    const sources = links.filter((l) => l.to === id);
    if (b.role === "client") {
      const brings = sources.filter((l) => l.kind === "bring");
      const missing = brings.filter((l) => down(l.from) || idle(l.from)).map((l) => l.from);
      if (missing.length) {
        const other = brings.length > missing.length || (calls.get(id)!.length > 0 && !down(id));
        set(id, other ? "degraded" : "stopped", `Gets nothing from ${names(missing)}.`);
        continue;
      }
    }
    if (down(id)) set(id, "stopped", why.get(id)!);
    else if (idle(id)) {
      const from = [...new Set(sources.map((l) => l.from))];
      const cause = from.filter(down);
      set(id, "idle", cause.length ? `Runs, but nothing new comes from ${names(cause)}.` : from.every((f) => role(f) === "queue") ? "Finishes what was waiting. Then nothing new comes." : `Runs, but nothing new reaches it.`);
    } else set(id, harm.get(id) ? "degraded" : "works", why.get(id) || "Not affected.");
  }

  const at = (id: string) => result.boxes[id]?.state;
  arrows.forEach((arrow, i) => {
    const own = links.filter((l) => l.edge === i);
    if (!own.length) {
      const dead = [arrow.from, arrow.to].filter((id) => by.has(id) && down(id));
      result.arrows[i] = dead.length ? { state: "stopped", why: `${is(dead)}.` } : { state: "works", why: "Not affected." };
      return;
    }
    const each = own.map((l): Effect => {
      const [from, to] = [name(l.from), name(l.to)];
      if (down(l.to)) return { state: "stopped", why: l.kind === "read" ? `${to} cannot read from ${from}.` : `${from} cannot reach ${to}.` };
      if (down(l.from) || at(l.from) === "idle") return { state: "idle", why: `Nothing comes from ${from}.` };
      if (l.kind === "call" && harm.get(l.to) === 1) return { state: "degraded", why: `${to} is slower or runs only in part.` };
      return { state: "works", why: "Not affected." };
    });
    const states = new Set(each.map((e) => e.state));
    const worst = (["stopped", "idle", "degraded", "works"] as const).find((s) => states.has(s))!;
    const first = each.find((e) => e.state === worst)!;
    result.arrows[i] = worst !== "works" && count(each, (e) => e.state === "works") ? { state: "degraded", why: `Only in part: ${first.why}` } : first;
  });
  return result;
}

/** How many others stop or wait without each box, those that the most depends on first. */
export function weakest(needs: Needs): { id: string; label: string; hurt: number }[] {
  return needs.boxes
    .filter((b) => b.role !== "client")
    .map((b) => ({ id: b.id, label: b.label, hurt: count(Object.values(effectsOf(needs, new Set([b.id])).boxes), (e) => e.state === "stopped" || e.state === "waiting") }))
    .sort((a, b) => b.hurt - a.hurt);
}
