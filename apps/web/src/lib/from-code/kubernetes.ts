import { targetsIn } from "./connections.ts";
import { arrows, type Box, clean, count, type Frame, type Graph, ids, list } from "./graph.ts";
import { iconOf, imageName } from "./icons.ts";
import { isValues, listOf, mappings, textOf, type Values, valuesOf } from "./yaml.ts";

const WORKLOADS: Record<string, string> = { Deployment: "k8s-deployment", StatefulSet: "k8s-statefulset", DaemonSet: "k8s-daemonset", Job: "k8s-job", CronJob: "k8s-cronjob", Pod: "k8s-pod" };
/** Where requests come in, with the rules that name Services. */
const DOORS: Record<string, string> = { Ingress: "k8s-ingress", HTTPRoute: "k8s-ingress", GRPCRoute: "k8s-ingress" };
/** Above this many boxes, a Service and the one workload behind it are one box. */
const ROOMY = 18;

interface Thing { kind: string; name: string; ns: string; spec: Values; all: Values }

export const isManifest = (v: Values) => typeof v.kind === "string" && typeof v.apiVersion === "string";
const is = (table: Record<string, string>, t: Thing) => Object.hasOwn(table, t.kind);

/** `kind: List` holds others. */
const flat = (v: Values): Values[] => (Array.isArray(v.items) && String(v.kind).endsWith("List") ? v.items.filter(isValues) : [v]);

function thingsOf(docs: Values[]): Thing[] {
  const all = new Map<string, Thing>();
  for (const d of docs.flatMap(flat)) {
    const meta = valuesOf(d.metadata);
    const kind = textOf(d.kind) ?? "";
    const name = textOf(meta.name) ?? textOf(meta.generateName);
    if (!/^\w{1,60}$/.test(kind) || !name) continue;
    const ns = textOf(meta.namespace) ?? "default";
    const key = `${ns}/${kind}/${name}`;
    // The same object can be in two files, such as a base and what is built from it.
    if (!all.has(key)) all.set(key, { kind, name, ns, spec: valuesOf(d.spec), all: d });
  }
  return [...all.values()];
}

const podOf = (t: Thing) => (t.kind === "Pod" ? t.all : valuesOf(t.kind === "CronJob" ? valuesOf(valuesOf(t.spec.jobTemplate).spec).template : t.spec.template));
const containersOf = (t: Thing, key: "containers" | "initContainers") => listOf(valuesOf(podOf(t).spec)[key]).filter(isValues);

export function kubernetesGraph(docs: Values[]): Graph {
  const things = thingsOf(docs);
  const id = ids();
  const own = (t: Thing) => id(`${t.name} ${t.kind} ${t.ns}`);
  const workloads = things.filter((t) => is(WORKLOADS, t));
  const services = things.filter((t) => t.kind === "Service");
  const doors = things.filter((t) => is(DOORS, t));
  const scalers = things.filter((t) => t.kind === "HorizontalPodAutoscaler");
  const configs = new Map(things.filter((t) => t.kind === "ConfigMap").map((t) => [`${t.ns}/${t.name}`, valuesOf(t.all.data)]));
  const drawn = [...doors, ...services, ...workloads];

  const spaces = [...new Set(drawn.map((t) => t.ns))];
  const framed = spaces.length > 1 || (spaces.length === 1 && spaces[0] !== "default");
  const frames: Frame[] = framed ? spaces.map((ns) => ({ id: id(`${ns} namespace`), name: `${clean(ns)} namespace`, icon: "k8s-namespace" })) : [];
  const parent = (t: Thing) => (framed ? id(`${t.ns} namespace`) : undefined);

  /** The workloads whose labels a Service asks for. */
  const chosen = (s: Thing) => {
    const wanted = Object.entries(valuesOf(s.spec.selector));
    return workloads.filter((w) => {
      const labels = valuesOf(valuesOf(podOf(w).metadata).labels);
      return wanted.length > 0 && w.ns === s.ns && wanted.every(([k, v]) => labels[k] === v);
    });
  };
  const behind = new Map(services.map((s) => [s, chosen(s)]));
  // In a large cluster a Service is drawn as the workload that it leads to.
  const folded = new Map<Thing, Thing>();
  if (drawn.length > ROOMY) for (const [s, to] of behind) if (to.length === 1) folded.set(s, to[0]);
  const at = (t: Thing) => own(folded.get(t) ?? t);

  const boxes: Box[] = [];
  for (const t of drawn) {
    if (folded.has(t)) continue;
    if (!is(WORKLOADS, t)) {
      const far = t.kind === "Service" && t.spec.type === "ExternalName";
      boxes.push({ id: own(t), name: clean(t.name), kind: far ? "Service, outside of the cluster" : t.kind, icon: DOORS[t.kind] ?? "k8s-service", parent: parent(t) });
      continue;
    }
    const image = imageName(containersOf(t, "containers")[0]?.image);
    const copies = t.spec.replicas === undefined ? 1 : Number(t.spec.replicas);
    const schedule = textOf(t.spec.schedule) ?? "";
    const about = [image !== t.name && image, copies !== 1 && Number.isInteger(copies) && `${copies} copies`, /^[\d*/,-]+( [\d*/,\w-]+){4}$/.test(schedule) && "on a schedule"].filter(Boolean).join(", ");
    // A known program shows its own logo. Everything else shows what kind of workload it is.
    const logo = iconOf(t.name, image, "");
    boxes.push({ id: own(t), name: clean(t.name), kind: t.kind, about: about || undefined, icon: !logo || ["web", "server", "workflow"].includes(logo) ? WORKLOADS[t.kind] : logo, parent: parent(t) });
  }

  const links = arrows();
  const outside = (to: Thing, label?: string) => {
    if (!boxes.some((b) => b.outside)) boxes.unshift({ id: id("outside"), name: "Outside", kind: "Traffic from outside", icon: "users", outside: true });
    links.add(id("outside"), at(to), { label });
  };
  const service = (name: unknown, ns: string) => services.find((s) => s.name === name && s.ns === ns);

  const hosts = new Set<string>();
  for (const d of doors) {
    const its = [...listOf(d.spec.rules).map((r) => valuesOf(r).host), ...listOf(d.spec.hostnames)].filter((h): h is string => typeof h === "string" && /^[*\w.-]{1,100}$/.test(h)).map((h) => h.replace("*", "any"));
    for (const h of its) hosts.add(h);
    outside(d, list([...new Set(its)], 2) || undefined);
    for (const m of mappings(d.spec)) {
      // `path` stands beside `backend`, and the Service is in it.
      const backend = valuesOf(m.backend ?? m.defaultBackend);
      const to = service(valuesOf(backend.service).name ?? backend.serviceName, d.ns);
      if (to) links.add(own(d), at(to), { label: typeof m.path === "string" && /^\/[\w/.-]{1,24}$/.test(m.path) ? m.path : undefined });
      for (const ref of listOf(m.backendRefs).filter(isValues)) {
        const far = service(ref.name, textOf(ref.namespace) ?? d.ns);
        if (far) links.add(own(d), at(far));
      }
    }
  }
  for (const [s, to] of behind) {
    const type = textOf(s.spec.type);
    if (type === "LoadBalancer" || type === "NodePort") {
      const ports = listOf(s.spec.ports).map((p) => textOf(valuesOf(p)[type === "NodePort" ? "nodePort" : "port"]) ?? "").filter((p) => /^\d{1,5}$/.test(p));
      outside(s, ports.length ? `port ${list(ports, 3)}` : undefined);
    }
    for (const w of to) links.add(at(s), own(w));
  }

  const secret: string[] = [];
  for (const w of workloads) {
    // `db`, `db.shop`, `db.shop.svc.cluster.local`
    const find = (host: string) => {
      const [name, ns = w.ns, kind = "svc"] = host.split(".");
      return kind === "svc" ? service(name, ns) : undefined;
    };
    const look = (key: string, value: unknown) => {
      for (const t of targetsIn(key, value, (h) => !!find(h))) links.add(own(w), at(find(t.host)!), { label: t.label });
    };
    let hidden = false;
    for (const c of [...containersOf(w, "initContainers"), ...containersOf(w, "containers")]) {
      for (const e of listOf(c.env).filter(isValues)) {
        const key = textOf(e.name) ?? "";
        const from = valuesOf(e.valueFrom);
        look(key, e.value);
        const ref = valuesOf(from.configMapKeyRef);
        look(key, configs.get(`${w.ns}/${ref.name}`)?.[String(ref.key)]);
        hidden ||= !!from.secretKeyRef;
      }
      for (const e of listOf(c.envFrom).filter(isValues)) {
        for (const [key, value] of Object.entries(configs.get(`${w.ns}/${valuesOf(e.configMapRef).name}`) ?? {})) look(key, value);
        hidden ||= !!e.secretRef;
      }
      for (const arg of [...listOf(c.command), ...listOf(c.args)]) look("", arg);
    }
    if (hidden) secret.push(clean(w.name));
  }

  const notes: string[] = [];
  for (const h of scalers) {
    const target = valuesOf(h.spec.scaleTargetRef).name;
    const [least, most] = [Number(h.spec.minReplicas ?? 1), Number(h.spec.maxReplicas)];
    if (typeof target === "string" && most && least >= 0) notes.push(`${clean(target)} runs ${least} to ${most} copies, as many as the load needs.`);
  }
  if (secret.length) notes.push(`${list(secret)} ${secret.length === 1 ? "gets" : "get"} settings from Secrets. These are not read, so an arrow can be missing.`);
  if (folded.size) notes.push("A Service and the workload behind it are drawn as one box.");
  const alone = [...behind].filter(([s, to]) => !to.length && s.spec.type !== "ExternalName").map(([s]) => clean(s.name));
  if (alone.length) notes.push(`No workload in these files belongs to the ${alone.length === 1 ? "Service" : "Services"} ${list(alone)}.`);

  const others = new Map<string, number>();
  for (const t of things) if (!drawn.includes(t) && !scalers.includes(t) && t.kind !== "Namespace") others.set(t.kind, (others.get(t.kind) ?? 0) + 1);
  const left = others.size ? [`Supporting objects: ${list([...others].sort((a, b) => b[1] - a[1]).map(([k, n]) => `${n} ${k}`), 12)}.`] : [];

  const parts = [count(workloads.length, "workload"), services.length && count(services.length, "Service")].filter((x): x is string => !!x);
  return {
    of: "Kubernetes", name: framed && spaces.length === 1 ? clean(spaces[0]) : undefined, boxes, frames, arrows: links.all(), notes, left,
    summary: `${list(parts)}${spaces.length > 1 ? ` in ${spaces.length} namespaces` : ""}.${hosts.size ? ` Traffic comes in at ${list([...hosts].map((h) => clean(h)), 3)}.` : ""}`,
  };
}
