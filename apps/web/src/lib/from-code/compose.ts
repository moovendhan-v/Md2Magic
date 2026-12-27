import { targetsIn } from "./connections.ts";
import { type Arrow, arrows, type Box, clean, count, type Frame, type Graph, ids, list } from "./graph.ts";
import { iconOf, imageName } from "./icons.ts";
import { isValues, listOf, texts, textOf, type Values, valuesOf } from "./yaml.ts";

export const isCompose = (v: Values) => isValues(v.services) && !v.apiVersion && Object.values(v.services).every((s) => s === null || isValues(s));

/** An environment is written as a list of `KEY=value` or as a mapping. */
const pairs = (v: unknown): [string, unknown][] =>
  Array.isArray(v) ? v.flatMap((x): [string, unknown][] => (typeof x === "string" && x.includes("=") ? [[x.slice(0, x.indexOf("=")), x.slice(x.indexOf("=") + 1)]] : [])) : Object.entries(valuesOf(v));
const names = (v: unknown): string[] => (Array.isArray(v) ? v.flatMap((x) => textOf(x) ?? []) : Object.keys(valuesOf(v)));

/** The ports outside, as `8080`, or `localhost:8080` when only this computer gets there. */
function portsOf(v: unknown): string[] {
  return listOf(v).flatMap((p) => {
    // `8080:80`, `127.0.0.1:8080:80/tcp`, `[::1]:8080:80`. A variable counts with the value it has without one.
    const m = /^(?:(.*):)?([\d-]+):[\d-]+$/.exec((textOf(p) ?? "").replace(/\$\{\w+:?-([^}]*)\}/g, "$1").replace(/\/\w+$/, ""));
    const [host, port] = isValues(p) ? [textOf(p.host_ip) ?? "", textOf(p.published) ?? ""] : [m?.[1] ?? "", m?.[2] ?? ""];
    if (!/^\d{1,5}(-\d{1,5})?$/.test(port)) return [];
    return [/^(127\.|localhost|\[?::1)/.test(host) ? `localhost:${port}` : port];
  });
}

/** What the files say about each service together, as with `docker compose -f a -f b`. */
function merged(files: Values[]): Map<string, Values> {
  const all = new Map<string, Values>();
  for (const f of files)
    for (const [name, more] of Object.entries(valuesOf(f.services))) {
      const [old, now] = [all.get(name) ?? {}, valuesOf(more)];
      const next: Values = { ...old, ...now };
      for (const key of ["environment", "depends_on", "links", "ports", "networks", "env_file"]) {
        const [a, b] = [old[key], now[key]];
        if (!a || !b) continue;
        if (key === "environment") next[key] = Object.fromEntries([...pairs(a), ...pairs(b)]);
        else if (Array.isArray(a) && Array.isArray(b)) next[key] = [...a, ...b];
        else next[key] = isValues(a) && isValues(b) ? { ...a, ...b } : [...names(a), ...names(b)];
      }
      all.set(name, next);
    }
  return all;
}

export function composeGraph(files: Values[]): Graph {
  const services = merged(files);
  const id = ids();
  const boxes: Box[] = [];
  const links = arrows();
  const notes: string[] = [];

  /** Every name that a service answers to on the network. */
  const hosts = new Map<string, string>();
  for (const [name, s] of services) {
    const aliases = Object.values(valuesOf(s.networks)).flatMap((n) => listOf(valuesOf(n).aliases));
    for (const h of [s.container_name, s.hostname, ...aliases]) if (typeof h === "string") hosts.set(h.toLowerCase(), name);
  }
  for (const name of services.keys()) hosts.set(name.toLowerCase(), name);

  // Networks are frames when they really part the services. A service in two of them stands between them.
  const inOne = new Map<string, string[]>();
  for (const [name, s] of services) {
    const own = names(s.networks);
    if (own.length === 1 && own[0] !== "default") inOne.set(own[0], [...(inOne.get(own[0]) ?? []), name]);
  }
  const drawn = [...inOne].filter(([, own]) => own.length > 1 && own.length < services.size);
  const frames: Frame[] = drawn.map(([net]) => ({ id: id(`${net} network`), name: `${clean(net)} network`, icon: "network" }));
  const frameOf = new Map(drawn.flatMap(([net, own]) => own.map((s) => [s, id(`${net} network`)] as const)));

  for (const [name, s] of services) {
    const image = imageName(s.image);
    const copies = Number(valuesOf(s.deploy).replicas ?? s.scale);
    const about = [image ? (image === name ? "" : image) : s.build ? "built from source" : "", copies > 1 ? `${copies} copies` : ""].filter(Boolean).join(", ");
    boxes.push({ id: id(name), name: clean(name), kind: "Service", about: about || undefined, icon: iconOf(name, image), parent: frameOf.get(name) });
  }

  const open: string[] = [];
  for (const [name, s] of services) {
    const to = (host: string, more?: Omit<Arrow, "from" | "to">) => {
      const target = hosts.get(host.toLowerCase());
      if (target) links.add(id(name), id(target), more);
    };
    // Settings first: they know what kind of connection it is.
    const said: [string, unknown][] = [...pairs(s.environment), ...texts(s.command, "command"), ...texts(s.entrypoint, "entrypoint")];
    for (const [key, value] of said) for (const t of targetsIn(key, value, (h) => hosts.has(h))) to(t.host, { label: t.label });
    for (const link of listOf(s.links)) if (typeof link === "string") to(link.split(":")[0]);
    const needs = valuesOf(s.depends_on);
    for (const need of names(s.depends_on)) to(need, valuesOf(needs[need]).condition === "service_completed_successfully" ? { label: "waits for it" } : {});
    const ports = [...new Set(portsOf(s.ports))];
    if (ports.length) {
      if (!open.length) boxes.unshift({ id: id("outside"), name: "Outside", kind: "Published ports", icon: "web", outside: true });
      links.add(id("outside"), id(name), { label: ports.slice(0, 3).join(", ") });
      open.push(`${clean(name)} (port ${ports.slice(0, 3).join(", ")})`);
    }
  }

  const unread = [...services].filter(([, s]) => s.env_file).map(([n]) => clean(n));
  if (unread.length) notes.push(`Settings from env files are not read, so arrows of ${list(unread)} can be missing.`);
  const volumes = new Set(files.flatMap((f) => Object.keys(valuesOf(f.volumes))));
  const used = [...services].filter(([, s]) => listOf(s.volumes).some((v) => volumes.has(isValues(v) ? String(v.source) : String(v).split(":")[0]))).map(([n]) => clean(n));
  if (used.length) notes.push(`${list(used)} ${used.length === 1 ? "keeps its" : "keep their"} data on a named volume.`);

  const name = files.map((f) => textOf(f.name)).find((n) => n && !n.includes("$"));
  const summary = `${count(services.size, "service")}. ${open.length ? `From outside you reach ${list(open, 4)}.` : "No port is open to the outside."}`;
  return { of: "Docker Compose", name: name && clean(name), boxes, frames, arrows: links.all(), summary, notes, left: [] };
}
