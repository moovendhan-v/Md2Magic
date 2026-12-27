import { arrows, type Box, clean, count, type Frame, type Graph, ids, list } from "./graph.ts";
import { type Block, type Expression, settingsIn } from "./hcl.ts";
import { DOORS, FRAMES, iconFor, JOINTS, KEPT, PARTS, PLUMBING, typeName } from "./terraform-types.ts";

interface Resource { address: string; type: string; name: string; block: Block }

/** Outputs of a module that only say where something is, such as `module.vpc.private_subnets`. */
const PLACE = /vpc|subnet|network|security_group|(^|_)sg(_|$)/;
/** Look-ups that every configuration has, and that stand for nothing. */
const LOOKUPS = /_(policy_document|ami|caller_identity|region|regions|availability_zones|partition|client_config|project|image)$|^archive_/;

export const isTerraform = (blocks: Block[]) => blocks.some((b) => ["resource", "module", "data", "variable", "output", "provider", "terraform", "locals"].includes(b.type));

export function terraformGraph(blocks: Block[]): Graph {
  const all = new Map<string, Resource>();
  const looked = new Map<string, Block>();
  const locals = new Map<string, Expression>();
  let twice = 0;
  for (const b of blocks) {
    if (b.type === "locals") for (const [name, value] of b.settings) locals.set(name, value);
    if (b.type === "data" && b.labels.length === 2) looked.set(b.labels.join("."), b);
    const type = b.type === "module" && b.labels.length === 1 ? "module" : b.type === "resource" && b.labels.length === 2 ? b.labels[0] : "";
    if (!type) continue;
    const name = b.labels.at(-1)!;
    if (all.has(`${type}.${name}`)) twice++;
    else all.set(`${type}.${name}`, { address: `${type}.${name}`, type, name, block: b });
  }

  /** Outputs of modules that something uses. */
  const outputs = new Map<Resource, Set<string>>();
  /** Everything that a piece of code refers to, also through locals and look-ups. */
  const refer = (from: Expression[]): { to: Resource; output?: string }[] => {
    const out: { to: Resource; output?: string }[] = [];
    const seen = new Set<unknown>();
    const look = (e: Expression) => {
      if (seen.has(e)) return;
      seen.add(e);
      for (const [, data, type, name, output] of e.code.matchAll(/(?<![\w.-])(data\.)?([a-z]\w*)\.([\w-]+)(?:\.([a-z]\w*))?/g)) {
        if (type === "local") {
          const value = locals.get(name);
          if (value) look(value);
        } else if (data) {
          const b = looked.get(`${type}.${name}`);
          if (b) for (const s of settingsIn(b)) look(s);
        } else {
          const to = all.get(`${type}.${name}`);
          if (to && !seen.has(`${to.address} ${output}`)) {
            seen.add(`${to.address} ${output}`);
            out.push({ to, output });
          }
        }
      }
    };
    for (const e of from) look(e);
    return out;
  };
  const memo = new Map<Resource, { to: Resource; output?: string }[]>();
  const refs = (r: Resource) => {
    let own = memo.get(r);
    if (!own) memo.set(r, (own = refer(settingsIn(r.block)).filter((x) => x.to !== r)));
    return own;
  };
  const named = (r: Resource, names: string[]) => refer(settingsIn(r.block, names)).map((x) => x.to);
  for (const r of all.values()) for (const { to, output } of refs(r)) if (to.type === "module" && output) outputs.set(to, (outputs.get(to) ?? new Set()).add(output));

  const isJoint = (r: Resource) => Object.hasOwn(JOINTS, r.type);
  const hasService = [...all.values()].some((r) => r.type === "aws_ecs_service");
  const isPart = (r: Resource) => PARTS.test(r.type) && !(!hasService && /^aws_ecs_(cluster|task_definition)$/.test(r.type));
  const isFrame = (r: Resource) => FRAMES.test(r.type) || (r.type === "module" && !!outputs.get(r)?.size && [...outputs.get(r)!].every((o) => PLACE.test(o)));
  const isPlumbing = (r: Resource) => !KEPT.test(r.type) && !isPart(r) && !isFrame(r) && !isJoint(r) && r.type !== "module" && PLUMBING.test(r.type);
  const isThing = (r: Resource) => !isPart(r) && !isFrame(r) && !isJoint(r) && !isPlumbing(r);
  const things = [...all.values()].filter(isThing);

  /** Something with its parts: a service with the task definition that it runs. */
  const whole = (r: Resource): Resource[] => {
    const out = new Set([r]);
    for (const x of out) for (const { to } of refs(x)) if (isPart(to) && !/_target_group$/.test(to.type)) out.add(to);
    return [...out];
  };
  /** What a reference stands for: a part leads to what it belongs to. */
  const meant = (r: Resource, seen = new Set<Resource>()): Resource[] => {
    if (seen.has(r)) return [];
    seen.add(r);
    if (isThing(r)) return [r];
    if (/_(lb|alb)_target_group$/.test(r.type)) return serving(r);
    if (/_listener$/.test(r.type)) return named(r, ["load_balancer_arn"]).flatMap((x) => meant(x, seen));
    if (r.type === "google_pubsub_subscription") return named(r, ["topic"]).flatMap((x) => meant(x, seen));
    return isPart(r) ? refs(r).flatMap((x) => meant(x.to, seen)) : [];
  };
  /** Who answers behind a target group: those that name it, or that are attached to it. */
  const serving = (group: Resource): Resource[] =>
    [...all.values()].filter((x) => !isJoint(x) && refs(x).some((y) => y.to === group)).flatMap((x) => (isThing(x) ? [x] : refs(x).filter((y) => y.to !== group).flatMap((y) => (isThing(y.to) ? [y.to] : []))));

  // Frames: a subnet in its network. What is in several subnets is in what these share.
  const placing = new Set<Resource>();
  const framesAt = (r: Resource): Resource[] =>
    [...new Set((isThing(r) ? whole(r) : [r]).flatMap((x) => refs(x)).flatMap(({ to, output }) => {
      if (isFrame(to)) return to.type !== "module" || (output && PLACE.test(output)) ? [to] : [];
      return /_(subnet_group|security_group|network_interface)$/.test(to.type) ? refs(to).map((x) => x.to).filter(isFrame) : [];
    }))].filter((x) => x !== r);
  const parents = new Map<Resource, Resource | undefined>();
  const parentOf = (r: Resource): Resource | undefined => {
    if (parents.has(r)) return parents.get(r);
    if (placing.has(r)) return undefined;
    placing.add(r);
    const chains = framesAt(r).map((f) => [f, ...above(f)]);
    const deepest = Math.max(0, ...chains.map((c) => c.length));
    const parent = chains.filter((c) => c.length === deepest).reduce<Resource[] | undefined>((a, b) => (a ? a.filter((x) => b.includes(x)) : b), undefined)?.[0];
    placing.delete(r);
    parents.set(r, parent);
    return parent;
  };
  const above = (r: Resource): Resource[] => {
    const parent = parentOf(r);
    return parent ? [parent, ...above(parent)] : [];
  };

  const id = ids();
  const own = (r: Resource) => id(`${r.name} ${r.type}`);
  const literal = (r: Resource, name: string) => {
    const e = r.block.settings.find(([n]) => n === name)?.[1];
    return !e ? undefined : e.code.trim() || (e.strings.length === 1 ? e.strings[0] : undefined);
  };
  const number = (r: Resource, names: string[]) => {
    const e = settingsIn(r.block, names);
    return e.length === 1 && /^\d{1,5}$/.test(e[0].code.trim()) ? Number(e[0].code) : undefined;
  };
  const aboutOf = (r: Resource) => {
    const words = ["engine", "launch_type", "runtime", "database_version"].flatMap((n) => {
      const e = r.block.settings.find(([x]) => x === n)?.[1];
      // Only a plain word, never something that is put together.
      return e && !e.code.trim() && /^[A-Za-z][\w.-]{1,30}$/.test(e.strings[0] ?? "") ? [e.strings[0] === "FARGATE" ? "Fargate" : e.strings[0].toLowerCase()] : [];
    });
    const copies = Number(literal(r, "count") ?? literal(r, "desired_count"));
    if (copies > 1) words.push(`${copies} copies`);
    if (r.block.settings.some(([n]) => n === "for_each")) words.push("several");
    return words.join(", ") || undefined;
  };

  const frameKinds = [...all.values()].filter(isFrame);
  const filled = new Set<Resource>();
  for (const r of things) for (const f of above(r)) filled.add(f);
  // A network that nothing is in is a box like others.
  const boxed = [...things, ...frameKinds.filter((f) => !filled.has(f))];
  const frames: Frame[] = [...filled].map((f) => ({ id: own(f), name: `${clean(f.name)} ${f.type === "module" ? "module" : typeName(f.type)}`, icon: f.type === "module" ? iconFor("aws_vpc") : iconFor(f.type), parent: parentOf(f) && own(parentOf(f)!) }));
  const boxes: Box[] = boxed.map((r) => ({
    id: own(r), name: clean(r.name), kind: r.type === "module" ? "Module" : clean(typeName(r.type)), about: aboutOf(r), parent: parentOf(r) && own(parentOf(r)!),
    icon: literal(r, "launch_type") === "FARGATE" ? "aws-fargate" : iconFor(r.type, r.type === "module" ? r.block.settings.find(([n]) => n === "source")?.[1].strings[0] : ""),
  }));

  const links = arrows();
  const link = (from: Resource, to: Resource, more?: { label?: string; dashed?: boolean }) => {
    // The first one knows better: a load balancer leads to its service, although the service names it too.
    if (from !== to && isThing(from) && isThing(to) && !links.has(own(to), own(from))) links.add(own(from), own(to), more);
  };
  for (const r of all.values()) {
    if (isJoint(r)) {
      const [from, to, label] = JOINTS[r.type];
      const starts = named(r, from).flatMap((x) => meant(x));
      for (const a of starts) for (const b of named(r, to).flatMap((x) => meant(x))) link(a, b, { label });
    }
    if (r.type === "google_pubsub_subscription") for (const topic of meant(r)) for (const to of named(r, ["push_endpoint"]).flatMap((x) => meant(x))) link(topic, to, { label: "push" });
  }
  for (const r of things) {
    for (const x of whole(r)) {
      const from = named(x, ["replicate_source_db"]);
      for (const { to, output } of refs(x)) {
        if (isJoint(to) || /_target_group$/.test(to.type)) continue;
        if (to.type === "module" && /target_group/.test(output ?? "")) link(to, r);
        else if (from.includes(to)) link(to, r, { label: "copies to" });
        else if (to.type === "google_pubsub_subscription") for (const topic of meant(to)) link(topic, r);
        else for (const y of meant(to)) link(r, y, { label: r.type === y.type && /_queue$/.test(y.type) ? "dead letters" : /_ecr_repository$|_artifact_registry_repository$/.test(y.type) ? "image" : undefined });
      }
    }
  }

  // Often only the rights say what something uses.
  const may = (who: Resource, what: Resource) => {
    if (!links.has(own(who), own(what))) link(who, what, { label: "may use", dashed: true });
  };
  const holders = (identity: Resource) => things.filter((t) => whole(t).some((x) => refs(x).some(({ to }) => to === identity || (to.type === "aws_iam_instance_profile" && refs(to).some((y) => y.to === identity)))));
  let anyone: Resource[] = [];
  for (const p of all.values()) {
    if (/^aws_iam_(role_policy|role_policy_attachment|policy_attachment)$/.test(p.type)) {
      const roles = named(p, ["role", "roles"]);
      const granted = refs(p).flatMap(({ to }) => (to.type === "aws_iam_policy" ? refs(to).map((x) => x.to) : [to])).flatMap((x) => meant(x));
      for (const who of roles.flatMap(holders)) for (const what of granted) may(who, what);
    } else if (/^google_\w+_iam_(member|binding)$/.test(p.type)) {
      const members = settingsIn(p.block, ["member", "members"]);
      const accounts = refer(members).map((x) => x.to);
      const granted = refs(p).filter((x) => !accounts.includes(x.to)).flatMap((x) => meant(x.to));
      for (const who of accounts.flatMap(holders)) for (const what of granted) may(who, what);
      if (members.some((m) => m.strings.includes("allUsers"))) anyone = [...anyone, ...granted];
    } else if (p.type === "azurerm_role_assignment") {
      for (const who of named(p, ["principal_id"]).flatMap((x) => (isThing(x) ? [x] : holders(x)))) for (const what of named(p, ["scope"]).flatMap((x) => meant(x))) may(who, what);
    }
  }

  const led = new Set(links.all().map((a) => a.to));
  const inner = (r: Resource) => literal(r, "internal") === "true" || /^INTERNAL/.test(literal(r, "load_balancing_scheme") ?? "");
  const doors = [...new Set([...things.filter((r) => DOORS.test(r.type) && !inner(r)), ...anyone])].filter((r) => !led.has(own(r)));
  if (doors.length) boxes.unshift({ id: id("outside"), name: "Outside", kind: "Traffic from the internet", icon: "users", outside: true });
  for (const d of doors) links.add(id("outside"), own(d));

  const notes: string[] = [];
  const scaled = (r: Resource, least: string[], most: string[], of: Resource[]) => {
    const [min, max] = [number(r, least), number(r, most)];
    if (max && of.length) notes.push(`${list(of.map((x) => clean(x.name)))} runs ${min === undefined ? "up to" : `${min} to`} ${max} copies.`);
  };
  for (const r of all.values()) {
    if (r.type === "aws_appautoscaling_target") scaled(r, ["min_capacity"], ["max_capacity"], refs(r).map((x) => x.to).filter(isThing));
    else if (isThing(r) && r.type !== "module") scaled(r, ["min_size", "min_instance_count", "min_replicas"], ["max_size", "max_instance_count", "max_replicas"], [r]);
  }

  const left: string[] = [];
  const hidden = [...all.values()].filter((r) => isPlumbing(r) || isPart(r));
  const types = new Map<string, number>();
  for (const r of hidden) types.set(r.type, (types.get(r.type) ?? 0) + 1);
  if (hidden.length) left.push(`${count(hidden.length, "supporting resource")}: ${list([...types].sort((a, b) => b[1] - a[1]).map(([t, n]) => `${n} ${clean(t)}`), 10, "other kinds")}.`);
  const far = [...looked.keys()].filter((k) => !LOOKUPS.test(k.split(".")[0]));
  if (far.length) left.push(`${count(far.length, "data source")}, which ${far.length === 1 ? "looks" : "look"} up things that these files do not create: ${list(far.map((k) => clean(k)))}.`);
  if (twice) left.push(`${count(twice, "resource")} with a name that was there before. Read one folder at a time, because each is a configuration of its own.`);

  const modules = boxed.filter((r) => r.type === "module").length;
  const parts = [boxed.length - modules && count(boxed.length - modules, "main resource"), modules && count(modules, "module")].filter((x): x is string => !!x);
  return { of: "Terraform", boxes, frames, arrows: links.all(), notes, left, summary: `${list(parts)}.${doors.length ? ` The internet reaches ${list(doors.map((d) => clean(d.name)), 3)}.` : ""}` };
}
