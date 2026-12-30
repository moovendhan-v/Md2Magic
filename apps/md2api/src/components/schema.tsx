import { ChevronRight } from "lucide-react";
import { type ReactNode, useState } from "react";
import { To } from "@/components/bits";
import { Note } from "@/components/note";
import type { Address } from "@/lib/address";
import { isObj, type Obj, type Schema } from "@/lib/api";
import { type Group, opens, type Shape, shapeOf } from "@/lib/shape";
import { show } from "@/lib/words";

/** The rules of a value, below its name. */
export function Rules({ s }: { s: Shape }) {
  const code = (v: unknown) => <code className="rounded bg-muted px-1 py-0.5 font-mono text-[0.85em] text-foreground [overflow-wrap:anywhere]">{show(v) === "" ? "“”" : show(v)}</code>;
  const words = [...s.rules, s.readOnly && "only comes back", s.writeOnly && "is only sent"].filter(Boolean).join("; ");
  const example = !s.values && !s.fixed ? s.examples.find((e) => typeof e !== "object" && e !== null) : undefined;
  if (!words && !s.values && !s.fixed && !s.default && example === undefined) return null;
  return (
    <div className="mt-1 space-y-1 text-sm text-muted-foreground">
      {words && <p className="[overflow-wrap:anywhere]">{words.charAt(0).toUpperCase() + words.slice(1)}</p>}
      {s.fixed && <p>Always {code(s.fixed.value)}</p>}
      {s.values && (s.values.some((v) => v.note) ? <ul className="space-y-1">{s.values.map((v, i) => <li key={i}>{code(v.value)} {v.note}</li>)}</ul> : <p className="flex flex-wrap items-center gap-1.5">One of {s.values.slice(0, 40).map((v, i) => <span key={i}>{code(v.value)}</span>)}{s.values.length > 40 && ` and ${s.values.length - 40} more`}</p>)}
      {s.default && <p>If left out: {code(s.default.value)}</p>}
      {example !== undefined && <p>Example: {code(example)}</p>}
    </div>
  );
}

interface Around { root: Obj; address: Address; models: Obj }
/** The type in words. A model is a link to its page. */
export function Type({ s, address, models, below }: { s: Shape; address: Address; models: Obj; below?: string }) {
  const name = s.name && Object.hasOwn(models, s.name) && s.name !== below ? s.name : undefined;
  const [before, after] = name && s.type.includes(name) ? s.type.split(name) : [s.type, ""];
  return <span className="text-sm text-muted-foreground">{before}{name && s.type.includes(name) && <To to={{ ...address, view: "docs", op: undefined, model: name }} className="underline decoration-border underline-offset-4 hover:text-foreground hover:decoration-current">{name}</To>}{after}{s.format && ` (${s.format})`}{s.nullable && ", or null"}</span>;
}
export function Row({ name, required, s, note, old, children, extra }: { name: ReactNode; required?: boolean; s: Shape; note?: string; old?: boolean; children: ReactNode; extra?: ReactNode }) {
  const text = note ?? s.note;
  return (
    <>
      <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
        <code className={`font-mono text-sm font-medium [overflow-wrap:anywhere] ${old || s.deprecated ? "line-through decoration-muted-foreground" : ""}`}>{name}</code>
        {children}
        {required && <span className="text-xs font-medium text-changed">required</span>}
        {(old || s.deprecated) && <span className="text-xs font-medium text-removed">old</span>}
        {extra}
      </div>
      {text && <Note text={text} className="small mt-0.5" />}
      <Rules s={s} />
    </>
  );
}
function Item({ name, required, schema, around, open, below }: { name: ReactNode; required?: boolean; schema: Schema; around: Around; open: unknown[]; below?: string }) {
  const s = shapeOf(around.root, schema);
  const inner = innerOf(around.root, schema);
  const loops = open.includes(inner.key);
  const more = !loops && opens(around.root, s);
  const [on, setOn] = useState(open.length < 2 && !loops);
  return (
    <li className="py-3">
      <Row name={name} required={required} s={s} extra={more ? <button type="button" aria-expanded={on} onClick={() => setOn(!on)} className="-my-1 ml-auto inline-flex items-center gap-1 rounded-md px-1.5 py-1 text-xs text-muted-foreground hover:bg-muted hover:text-foreground"><ChevronRight aria-hidden className={`size-3.5 transition-transform ${on ? "rotate-90" : ""}`} /> {on ? "Close" : "Open"}<span className="sr-only"> its fields</span></button> : loops ? <span className="text-xs text-muted-foreground">as above</span> : null}><Type s={s} address={around.address} models={around.models} below={below} /></Row>
      {more && on && <div className="mt-2 border-l pl-3.5 sm:pl-4"><Fields schema={schema} open={open} {...around} /></div>}
    </li>
  );
}
/** A list has the fields of what is in it. */
function innerOf(root: Obj, schema: Schema): { s: Shape; key: unknown } {
  let now: Schema = schema;
  let s = shapeOf(root, now);
  for (let i = 0; i < 6 && s.kind === "list" && s.items !== undefined; i++) { now = s.items; s = shapeOf(root, now); }
  return { s, key: s.name ?? now };
}
function Choices({ g, around, open }: { g: Group; around: Around; open: unknown[] }) {
  const [at, setAt] = useState(0);
  const c = g.choices[Math.min(at, g.choices.length - 1)];
  const s = shapeOf(around.root, c.schema);
  return (
    <div className="py-3">
      <p className="text-sm text-muted-foreground">{g.how === "depends" ? "More rules, which depend on the values" : g.how === "one of" ? "One of these" : "One or more of these"}{g.by && <>. <code className="font-mono text-foreground">{g.by}</code> says which</>}</p>
      <div role="group" aria-label="Kinds" className="mt-2 flex flex-wrap gap-1.5">{g.choices.map((x, i) => <button key={i} type="button" aria-pressed={c === x} onClick={() => setAt(i)} className={`rounded-lg border px-2.5 py-1 text-sm ${c === x ? "border-api bg-api/10 font-medium text-foreground" : "text-muted-foreground hover:text-foreground"}`}>{x.label}</button>)}</div>
      <div className="mt-2">{!opens(around.root, s) && <div className="pt-1"><Type s={s} address={around.address} models={around.models} />{s.note && <Note text={s.note} className="small mt-0.5" />}<Rules s={s} /></div>}<Fields key={at} schema={c.schema} open={open} {...around} /></div>
    </div>
  );
}
/** All that is in an object or a list. */
export function Fields({ schema, open = [], ...around }: { schema: Schema; open?: unknown[] } & Around) {
  const { s, key } = innerOf(around.root, schema);
  const inside = [...open, key];
  if (!s.props.length && !s.groups.length && !s.places && !isObj(s.extra)) return null;
  return (
    <div className="divide-y">
      {(s.props.length > 0 || s.places || isObj(s.extra)) && <ul className="divide-y">
        {s.props.map((p) => <Item key={p.name} name={p.rule ? <span className="font-sans text-muted-foreground">names that fit {p.name}</span> : p.name} required={p.required} schema={p.schema} around={around} open={inside} />)}
        {s.places?.map((p, i) => <Item key={i} name={<span className="text-muted-foreground">[{i}]</span>} schema={p} around={around} open={inside} />)}
        {isObj(s.extra) && <Item name={<span className="font-sans font-normal text-muted-foreground">any other name</span>} schema={s.extra} around={around} open={inside} />}
      </ul>}
      {s.groups.map((g, i) => <Choices key={i} g={g} around={around} open={inside} />)}
    </div>
  );
}
