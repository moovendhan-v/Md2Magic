import { CopyButton, Heading, Method, To } from "@/components/bits";
import { Code, Panel, Pre } from "@/components/code";
import { Note } from "@/components/note";
import { Resize } from "@/components/resize";
import { Fields, Rules } from "@/components/schema";
import type { Address } from "@/lib/address";
import type { Api } from "@/lib/api";
import { sampleOf } from "@/lib/sample";
import { opens, shapeOf } from "@/lib/shape";
import { model, typeWords, usesOf } from "@/lib/words";

export function Model({ api, name, address }: { api: Api; name: string; address: Address }) {
  const schema = api.models[name];
  const s = shapeOf(api.root, schema);
  const uses = usesOf(api, name);
  const sample = sampleOf(api.root, schema, "answer");
  const text = JSON.stringify(sample, null, 2) ?? "";
  const words = s.kind === "object" ? "object" : typeWords(s);
  return (
    <div className="mx-auto w-full max-w-[84rem] p-5 pb-20 sm:p-8 sm:pb-24 xl:p-10">
      <p className="mb-2 text-sm text-muted-foreground">Model{words !== name && `, ${words}`}</p>
      <h1 className="font-display text-3xl font-extrabold tracking-tight [overflow-wrap:anywhere]">{name}</h1>
      <div className="mt-6 grid gap-x-10 gap-y-8 xl:grid-cols-[minmax(0,1fr)_min(var(--code,31rem),68%)]">
        <div className="min-w-0">
          {s.note && <Note text={s.note} />}
          <Rules s={s} />
          {opens(api.root, s) && <div className="mt-6 border-t"><Fields schema={schema} root={api.root} address={address} models={api.models} /></div>}
          <Heading>Where it is used</Heading>
          {uses.length ? <ul className="divide-y rounded-xl border text-sm">{uses.map((o) => <li key={o.id}><To to={{ ...address, model: undefined, op: o.id }} className="flex items-baseline gap-3 px-4 py-2.5 hover:bg-muted/60"><Method method={o.method} className="w-14 text-xs" /><span className="min-w-0 [overflow-wrap:anywhere]">{o.title}</span></To></li>)}</ul> : <p className="text-sm text-muted-foreground">No endpoint uses it.</p>}
        </div>
        <div className="relative min-w-0"><Resize part="code" label="Width of the code" className="-left-7 max-xl:hidden" /><div className="xl:sticky xl:top-6"><Panel label="Example" title="Example" tools={<><CopyButton variant="ghost" size="sm" className="text-muted-foreground" text={() => model(api, name)}>Copy for AI</CopyButton><CopyButton variant="ghost" size="icon" className="text-muted-foreground" label="Copy the example" text={text} /></>}><Pre className="max-h-[70dvh]"><Code text={text} /></Pre></Panel></div></div>
      </div>
    </div>
  );
}
