import { list } from "./graph.ts";
import { alike, type Api, type Call, type Given, type Message, type Need, SAME } from "./openapi.ts";
import { a, capital, wordsOf } from "./words.ts";

/**
 * Finds in which order the calls of an API are made. No AI and no guess about what a call does inside: links that the
 * file has, ids that one answer gives and another call needs, and what happens to one thing from its beginning to its end.
 * Every step is a call or a message that the file has.
 */
export interface Pass { need: Need; given: Given; /** The step that gives it. */ step: number }
export interface Step { call?: Call; message?: Message; uses: Pass[]; /** What the flow is about, not what comes first to make it possible. */ own: boolean }
export interface Flow {
  key: string;
  title: string;
  /** Why the steps are in this order. */
  by: "links" | "ids" | "paths" | "names" | "webhooks";
  steps: Step[];
}

/** So many are in the page at first, and so many can be chosen from. */
export const FIRST_FLOWS = 6;
const MOST_FLOWS = 12;
export const MOST_STEPS = 8;

/** After these, little can be done with a thing. They come last, wherever the file has them. */
const ENDINGS = new Set(["cancel", "close", "archive", "refund", "void", "revoke", "terminate", "reject", "disable", "deactivate", "suspend", "return", "expire", "abort", "end", "stop", "finish", "complete"]);
/** The groups of what can follow, in the order in which they happen. */
const ORDER = ["add", "read", "change", "action", "after", "look", "ending", "delete"] as const;
type Group = (typeof ORDER)[number];
/** How many of each, and which are kept first when a flow gets too long. */
const MOST: Record<Group, number> = { action: 3, add: 2, read: 1, after: 2, ending: 2, change: 1, look: 1, delete: 1 };

const ACCOUNT: [RegExp, string][] = [
  [/^(register|registration|sign ?up)\b/, "sign up"],
  [/^(log ?in|sign ?in)\b/, "sign in"],
  [/^(me|profile|who ?am ?i|user ?info|current user|get (me|profile|current user))$/, "read who you are"],
  [/^(refresh|renew)\b/, "renew the token"],
  [/^(log ?out|sign ?out)\b/, "sign out"],
];
const lastWords = (c: Call) => wordsOf(c.path.split("/").filter((s) => s && !s.includes("{")).pop() ?? "").join(" ");
const accountStep = (c: Call) => ACCOUNT.findIndex(([r]) => r.test(lastWords(c)) || r.test(wordsOf(c.id ?? "").join(" ")));

/** The call that gives the token, if the file has one. */
export function loginOf(api: Api): Call | undefined {
  const fits = api.calls.filter((c) => c.method === "POST" && c.token && !c.deprecated && !c.path.includes("{"))
    .map((c) => ({ c, said: `${lastWords(c)} ${wordsOf(c.id ?? "").join(" ")}` }))
    .filter(({ said }) => !/\b(refresh|renew|reset|revoke|verify|forgot|invite|register|sign ?up)\b/.test(said));
  return (fits.find(({ said }) => /\b(log ?in|sign ?in)\b/.test(said)) ?? fits.find(({ said }) => /\b(tokens?|auth\w*|sessions?)\b/.test(said)))?.c;
}
/** Sent with a token, and not with a key that never changes. */
export const withToken = (api: Api, c: Call) => c.security.some((s) => {
  const scheme = api.schemes.get(s);
  return scheme?.type === "bearer" || (scheme?.type === "header" && /^authorization$/i.test(scheme.name ?? ""));
});

/** Where a call gets what it needs, from the calls before it. */
function passed(need: Need, to: Call, before: Call[]): Pass | undefined {
  let best: (Pass & { fit: number }) | undefined;
  before.forEach((c, step) => {
    const linked = c.links.find((l) => l.to === to.id || l.to === to.key)?.gives[need.name];
    if (linked) best ??= { need, step, fit: 9, given: { name: linked.split(".").pop()!, at: linked, of: need.of, kind: need.kind, many: false } };
    for (const given of c.gives) {
      if (given.kind !== need.kind || !alike(given.of, need.of)) continue;
      // A cart with books in it is not where somebody looks for a book.
      if (given.many && !alike(c.thing, need.of)) continue;
      const same = wordsOf(given.name).join() === wordsOf(need.name).join();
      // The call that is about the thing knows best, and not one that only mentions it.
      const fit = (same ? 3 : 0) + (given.of === need.of ? 1 : 0) + (given.many ? 0 : 2) + (alike(c.thing, need.of) ? 4 : 0);
      if (!best || fit > best.fit) best = { need, given, step, fit };
    }
  });
  return best && { need, given: best.given, step: best.step };
}

export function findFlows(api: Api): Flow[] {
  const calls = api.calls.filter((c) => !c.deprecated && !["HEAD", "OPTIONS", "TRACE"].includes(c.method));
  const login = loginOf(api);
  const ofAccount = new Set(calls.filter((c) => c === login || accountStep(c) >= 0));
  const usual = calls.filter((c) => !ofAccount.has(c));
  const byName = new Map(usual.flatMap((c) => [[c.key, c] as const, ...(c.id ? [[c.id, c] as const] : [])]));

  /** Finds or makes what somebody else's call needs: a list to choose from first, and otherwise a new one. */
  const providers = usual.filter((c) => (c.kind === "list" && c.method === "GET") || (c.kind === "create" && c.method === "POST")).sort((x, y) => Number(x.kind !== "list") - Number(y.kind !== "list") || x.path.length - y.path.length);
  function first(call: Call, have: Call[], depth = 0): Call[] {
    const out: Call[] = [];
    for (const need of call.needs) {
      if (depth > 2 || passed(need, call, [...have, ...out])) continue;
      const fits = providers.filter((c) => c !== call && passed(need, call, [c]));
      // What is in a path is best found right above it. Elsewhere, something else can have the same name.
      const p = fits.find((c) => need.in === "path" && call.path.startsWith(`${c.path}/{${need.name}}`)) ?? fits.find((c) => (need.in === "path" ? c.thing === need.of : alike(c.thing, need.of)));
      if (p && !have.includes(p) && !out.includes(p)) out.push(...first(p, [...have, ...out, call], depth + 1), p);
    }
    return out;
  }

  /** The thing that is there after the call, and whether its answer says how it is called. */
  function made(c: Call): { thing: string; known: boolean } | undefined {
    const ids = c.gives.filter((g) => c.kind === "list" || !g.many);
    if (c.thing && ids.some((g) => alike(g.of, c.thing))) return { thing: c.thing, known: true };
    const bare = ids.find((g) => g.kind === SAME && wordsOf(g.name).length === 1 && g.at.split(".").length < 3);
    if (bare) return { thing: bare.of, known: true };
    return c.kind === "create" ? { thing: c.thing, known: false } : undefined;
  }

  function linkedFrom(start: Call): Call[] {
    const out: Call[] = [];
    const walk = (c: Call) => {
      for (const l of c.links) {
        const next = byName.get(l.to);
        if (!next || next === start || out.includes(next) || out.length >= MOST_STEPS) continue;
        out.push(next);
        walk(next);
      }
    };
    walk(start);
    return out;
  }

  const groupOf = (c: Call, thing: string, start: Call): Group => {
    const ends = ENDINGS.has(wordsOf(c.verb ?? "")[0]) || ENDINGS.has(wordsOf(c.thing)[0]);
    if (ends && c.method !== "GET") return "ending";
    if (c.kind === "action") return "action";
    if (alike(c.thing, thing)) return c.kind === "create" || c.kind === "other" ? "after" : c.kind === "list" ? "look" : c.kind;
    if (c.method === "POST") return c.path.startsWith(`${start.path}/`) ? "add" : "after";
    return c.method === "GET" ? "look" : c.method === "DELETE" ? "delete" : "change";
  };

  function flowFrom(start: Call, onlyReads: boolean): { flow: Flow; score: number } | undefined {
    const linked = linkedFrom(start);
    const byLinks = linked.length > 1;
    const thing = made(start) ?? (byLinks ? { thing: start.thing, known: true } : undefined);
    if (!thing) return undefined;
    const before = first(start, []).slice(-3);
    const signIn = login && [start, ...before].some((c) => withToken(api, c)) ? [login] : [];
    const head = [...signIn, ...before, start];
    const about = (c: Call) => alike(c.thing, thing.thing) && !["create", "list"].includes(c.kind);
    // Where the thing itself is: below the first call, or else at the shortest path that ends with it.
    const homes = usual.filter((c) => about(c) && c.path.endsWith("}")).map((c) => c.path.slice(0, c.path.lastIndexOf("/{"))).sort((x, y) => x.length - y.length);
    const home = homes.includes(start.path) ? start.path : homes.find((h) => usual.some((c) => c.thing === thing.thing && c.path.startsWith(`${h}/{`)));
    const strange = (c: Call) => about(c) && homes.length > 0 && !(home && c.path.startsWith(`${home}/{`));
    // What needs the thing that now is there.
    const next = byLinks ? linked : usual.filter((c) => c !== start && !before.includes(c) && (!onlyReads || c.method === "GET") && !strange(c) && (thing.known
      ? c.needs.some((n) => alike(n.of, thing.thing) && passed(n, c, [start]))
      : c.path.startsWith(`${start.path}/{`)));
    const groups = new Map(next.map((c) => [c, groupOf(c, thing.thing, start)]));
    const makers = next.filter((c) => ["add", "after"].includes(groups.get(c)!));
    // A call that needs yet another id is only for flows in which something gives it.
    const possible = next.filter((c) => byLinks || c.needs.every((n) => n.in !== "path" || passed(n, c, [...head, ...makers]) || (!thing.known && alike(n.of, thing.thing))));
    // Those about the thing itself count more than those about its parts.
    const sorted = byLinks ? possible : possible.sort((x, y) => Number(!alike(x.thing, thing.thing)) - Number(!alike(y.thing, thing.thing)));
    let room = MOST_STEPS - head.length - start.callbacks.length;
    const chosen = new Set<Call>();
    for (const g of byLinks ? [undefined] : (Object.keys(MOST) as Group[])) {
      for (const c of g ? sorted.filter((x) => groups.get(x) === g).slice(0, MOST[g]) : sorted) {
        const size = 1 + c.callbacks.length;
        // Without the call that makes a part, nothing can be done with the part.
        if (size > room || c.needs.some((n) => n.in === "path" && !passed(n, c, [...head, ...chosen]) && passed(n, c, makers))) continue;
        chosen.add(c);
        room -= size;
      }
    }
    if (!chosen.size) return undefined;
    const at = (c: Call) => (byLinks ? Number(["ending", "delete"].includes(groups.get(c)!)) : ORDER.indexOf(groups.get(c)!));
    const inFile = new Map((byLinks ? linked : usual).map((c, i) => [c, i]));
    const own = [start, ...[...chosen].sort((x, y) => at(x) - at(y) || inFile.get(x)! - inFile.get(y)!)];
    // What a later call needs comes before everything too, such as the book that goes into the cart.
    for (const c of own.slice(1)) {
      const more = first(c, [...before, ...own]).filter((p) => !own.includes(p));
      if (more.length > room) continue;
      before.push(...more);
      room -= more.length;
    }
    // The first call may be open to everyone, and a later one not.
    if (login && !signIn.length && room > 0 && [...before, ...own].some((c) => withToken(api, c))) signIn.push(login);
    const all = [...signIn, ...before, ...own];
    const steps = stepsOf(all, own);
    const passes = steps.flatMap((s) => (s.own ? s.uses : [])).length;
    const count = (g: Group) => own.filter((c) => groups.get(c) === g).length;
    const score = (byLinks ? 30 : 0) + passes * 5 + (count("action") + count("after")) * 6 + count("add") * 4 + own.flatMap((c) => c.callbacks).length * 10 + before.length * 3
      - (start.path.includes("{") ? 10 : 0) - (thing.known ? 0 : 10) - (start.kind === "list" ? 25 : 0);
    return { score, flow: { key: start.key, title: titleOf(start, thing.thing, own.slice(1), groups), by: linked.length && own.slice(1).every((c) => linked.includes(c)) ? "links" : thing.known ? "ids" : "paths", steps } };
  }

  /** Puts each message of the API after the call that asked for it. */
  function stepsOf(all: Call[], own: Call[]): Step[] {
    const steps: Step[] = [];
    const place: number[] = [];
    all.forEach((call, i) => {
      place.push(steps.length);
      const uses = call.needs.flatMap((n) => passed(n, call, all.slice(0, i)) ?? []).map((p) => ({ ...p, step: place[p.step] }));
      steps.push({ call, uses, own: own.includes(call) }, ...call.callbacks.map((message) => ({ message, uses: [], own: own.includes(call) })));
    });
    return steps;
  }

  /** `Create, pay and cancel an order`. */
  function titleOf(start: Call, thing: string, rest: Call[], groups: Map<Call, Group>): string {
    const verbs = rest.filter((c) => alike(c.thing, thing) && !["look", "after"].includes(groups.get(c)!)).flatMap((c) => (c.kind !== "action" ? c.kind : c.verb!.includes(" ") ? [] : c.verb === "checkout" ? "check out" : c.verb!));
    const makes = start.kind === "create" && alike(start.thing, thing);
    const does = [...new Set([...(makes ? ["create"] : start.kind === "list" ? ["find"] : []), ...(verbs.length > 2 ? verbs.filter((v) => v !== "read") : verbs)])];
    // What does not fit into `do this and that to an order`.
    const parts = [...new Set(rest.flatMap((c) => (c.kind === "action" ? (c.verb!.includes(" ") ? c.verb! : []) : alike(c.thing, thing) ? [] : c.method === "POST" ? (ENDINGS.has(c.thing) ? `${c.thing} it` : `add ${a(c.thing)}`) : c.method === "GET" ? `${c.kind} ${c.kind === "list" ? "each" : "the"} ${c.thing}` : [])))];
    const main = does.length ? `${list(does, 5)} ${a(thing)}` : "";
    const about = [main, ...parts.slice(0, verbs.length > 3 ? 0 : 1)].filter(Boolean).join(", and ");
    if (makes || start.kind === "list") return capital(about);
    if (start.kind === "read") return `${start.says}, then ${rest.at(-1)!.says.replace(/^[A-Z](?=[a-z])/, (l) => l.toLowerCase())}`;
    return about ? `${start.says}, then ${about}` : start.says;
  }

  const starts = usual.filter((c) => c.method === "POST" && !["change", "delete"].includes(c.kind));
  const created = starts.filter((c) => c.kind === "create").flatMap((c) => made(c)?.thing ?? []);
  // Reading can begin a chain of links as well.
  const linkedTo = new Set(usual.flatMap((c) => c.links.map((l) => byName.get(l.to))));
  starts.push(...usual.filter((c) => c.kind === "read" && c.links.length && !linkedTo.has(c)));
  const lists = usual.filter((c) => c.method === "GET" && c.kind === "list");
  // A search can be sent with POST too, and then it is a start like a list.
  const found = [...starts.flatMap((c) => flowFrom(c, false) ?? []), ...lists.flatMap((c) => flowFrom(c, created.some((t) => alike(t, c.thing))) ?? [])];

  const seen = new Set<string>();
  const flows: Flow[] = [];
  for (const { flow } of found.map((f, i) => ({ ...f, i })).sort((x, y) => y.score - x.score || x.i - y.i)) {
    const own = flow.steps.flatMap((s) => (s.own && s.call ? [s.call.key] : []));
    // Most of it was told already.
    if (flows.length >= MOST_FLOWS || own.filter((k) => seen.has(k)).length >= own.length * 0.6) continue;
    for (const k of own) seen.add(k);
    flows.push(flow);
  }
  // Two calls are hardly a flow. They are there when the API has little more.
  const long = flows.filter((f) => f.steps.length > 2);
  const out = [...long, ...flows.filter((f) => f.steps.length <= 2)].slice(0, MOST_FLOWS);

  const account = [...ofAccount].filter((c) => c === login || accountStep(c) !== 1).map((c) => ({ c, at: c === login ? 1 : accountStep(c) })).filter(({ at }, i, all) => all.findIndex((x) => x.at === at) === i).sort((x, y) => x.at - y.at);
  if (login && account.length > 1) out.unshift({ key: "sign-in", title: capital(list(account.map(({ at }) => ACCOUNT[at][1]))), by: "names", steps: stepsOf(account.map(({ c }) => c), account.map(({ c }) => c)) });
  if (api.webhooks.length) out.splice(Math.min(out.length, FIRST_FLOWS - 1), 0, { key: "webhooks", title: "What the API sends to you", by: "webhooks", steps: api.webhooks.slice(0, MOST_STEPS).map((message) => ({ message, uses: [], own: true })) });

  // Two paths can be about things of the same name.
  const titles = new Set<string>();
  for (const f of out) {
    const title = titles.has(f.title) ? `${f.title} (${f.steps.find((s) => s.own)?.call?.tag})` : f.title;
    f.title = title;
    for (let i = 2; titles.has(f.title); i++) f.title = `${title} ${i}`;
    titles.add(f.title);
  }
  return out;
}
