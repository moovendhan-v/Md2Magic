import { isSecretName } from "./privacy.ts";
import type { Event, Problem, Setting } from "./schema.ts";

/* Two more blocks a Markdown file can have beside its `dbml` block: `events` and `env`. */

const listed = (s: string) => s.split(",").map((x) => x.trim()).filter(Boolean);
const KEYS = ["from", "to", "tables", "data"] as const;

export function readEvents(text: string): { events: Event[]; problems?: Problem[] } {
  const events: Event[] = [];
  const problems: Problem[] = [];
  text.split("\n").forEach((raw, i) => {
    const line = i + 1;
    if (!raw.trim() || /^\s*(#|\/\/)/.test(raw)) return;
    const [, key, rest] = /^\s*([^:]+?)\s*(?::\s*(.*))?$/.exec(raw) ?? [];
    if (!/^\s/.test(raw)) {
      if (!key) return void problems.push({ line, message: "An event begins with its name, such as order.paid: Why it is sent." });
      return void events.push({ name: key, note: rest?.trim() || undefined, from: [], to: [], tables: [], data: [], line });
    }
    const e = events.at(-1);
    if (!e) return void problems.push({ line, message: "Write the name of the event first, at the beginning of a line." });
    const k = key?.toLowerCase();
    if (k === "data") e.data = listed(rest ?? "").map((d) => { const [, name, tag] = /^(.*?)(?:\s+@(\w+))?$/.exec(d)!; return { name, tag: tag?.toLowerCase() }; });
    else if (k === "from" || k === "to" || k === "tables") e[k] = listed(rest ?? "");
    else problems.push({ line, message: `“${key ?? raw.trim()}” is not known here. An event has ${KEYS.join(", ")}.` });
  });
  return problems.length ? { events: [], problems } : { events };
}

/** Like a `.env.example`: the comment above a name says what it is for. No value is ever kept. */
export function readSettings(text: string): Setting[] {
  const out: Setting[] = [];
  let above: string[] = [];
  text.split("\n").forEach((raw, i) => {
    const s = raw.trim();
    if (!s) return void (above = []);
    if (s.startsWith("#")) return void above.push(s.replace(/^#+\s?/, ""));
    const [, name, behind = ""] = /^(?:export\s+)?([A-Za-z_][\w.]*)\s*(?:=(.*))?$/.exec(s) ?? [];
    if (!name) return;
    // A # begins a comment only after a space. It can be part of a value.
    const [, value, beside = ""] = /^(.*?)(?:(?:^|\s)#\s?(.*))?$/.exec(behind)!;
    const said = [...above, beside].join(" ");
    const tag = (t: string) => new RegExp(`(^|\\s)@${t}\\b`, "i").test(said);
    const note = said.replace(/(^|\s)@(secret|public|optional|required)\b\.?/gi, "").replace(/\s+/g, " ").trim();
    const secret = tag("secret") || (!tag("public") && isSecretName(name));
    const plain = value.trim().replace(/^["']|["']$/g, "");
    out.push({ name, note: note || undefined, optional: tag("optional"), secret, line: i + 1, hasValue: secret && plain.length > 7 && !/^[<[{$].*|^(your|change|example|xxx|\.\.\.)|localhost|\*{3}|x{4}/i.test(plain) });
    above = [];
  });
  return out;
}
