import { type Diff, isSame } from "../src/lib/diff.ts";

const SIGN = { added: "+", removed: "-", changed: "~" };
/** What changed, and first what it can break. */
export function changes(d: Diff): string {
  if (isSame(d)) return "The API is the same.";
  const row = (c: Diff["other"][number]) => `  ${SIGN[c.kind]} ${c.what === "about" ? c.name : `${c.what} ${c.name}`}${c.details.length ? `: ${c.details.map((x) => `${x.label} ${x.was && x.is ? `${x.was} becomes ${x.is}` : x.is ? x.is : `${x.was} is taken out`}`.replace(/\s*\n\s*/g, " ")).join("; ")}` : ""}`;
  const ops = new Map<string, string[]>();
  for (const r of d.risks) ops.set(r.op ?? "", [...(ops.get(r.op ?? "") ?? []), `  - ${r.what}. ${r.why}`]);
  return [
    d.risks.length && `This can break programs that use the API:\n${[...ops].map(([op, all]) => `${op || "Everywhere"}\n${all.join("\n")}`).join("\n")}`,
    `What changed: ${[d.count.added && `${d.count.added} new`, d.count.changed && `${d.count.changed} changed`, d.count.removed && `${d.count.removed} gone`].filter(Boolean).join(", ") || "no endpoint"}`,
    ...d.ops.map((o) => `${SIGN[o.kind]} ${o.id}${o.kind === "added" ? ` (${o.title})` : ""}${o.changes.length ? `\n${o.changes.map(row).join("\n")}` : ""}`),
    d.other.length && d.other.map((c) => row(c).slice(2)).join("\n"),
  ].filter(Boolean).join("\n\n");
}
