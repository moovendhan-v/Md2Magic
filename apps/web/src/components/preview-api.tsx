import { ChevronDown } from "lucide-react";
import { useEffect, useState } from "react";
import { isValues, listOf, textOf, type Values, valuesOf } from "@/lib/from-code/yaml";

interface Endpoint { id: string; method: string; path: string; title: string; inputs: { name: string; where: string; needed: boolean }[]; answers: { code: string; text: string }[] }
interface Api { title: string; endpoints: Endpoint[] }

const METHODS = ["get", "post", "put", "patch", "delete"];
const LOOK: Record<string, string> = { get: "bg-emerald-100 text-emerald-900", post: "bg-blue-100 text-blue-900", put: "bg-amber-100 text-amber-900", patch: "bg-amber-100 text-amber-900", delete: "bg-red-100 text-red-900" };

function apiOf(doc: Values): Api {
  const endpoints = Object.entries(valuesOf(doc.paths)).flatMap(([path, ops]) => Object.entries(valuesOf(ops)).flatMap(([method, op]): Endpoint[] => {
    if (!METHODS.includes(method) || !isValues(op)) return [];
    return [{
      id: `${method} ${path}`, method, path, title: textOf(op.summary) || path,
      inputs: listOf(op.parameters).filter(isValues).map((p) => ({ name: textOf(p.name) ?? "", where: textOf(p.in) ?? "", needed: p.required === true || p.in === "path" })),
      answers: Object.entries(valuesOf(op.responses)).map(([code, a]) => ({ code, text: textOf(valuesOf(a).description) ?? "" })),
    }];
  }));
  return { title: textOf(valuesOf(doc.info).title) || "Untitled", endpoints };
}

/** The endpoints of an OpenAPI file. While it has a mistake, the last one that could be read stays. md2api shows all of it. */
export function ApiPreview({ text }: { text: string }) {
  const [api, setApi] = useState<Api>();
  const [wrong, setWrong] = useState(false);
  const [open, setOpen] = useState<string | null>();
  useEffect(() => {
    let old = false;
    void import("yaml").then(({ parse }) => {
      if (old) return;
      try {
        const doc: unknown = parse(text);
        if (isValues(doc)) setApi(apiOf(doc));
        setWrong(!isValues(doc));
      } catch {
        setWrong(true);
      }
    });
    return () => { old = true; };
  }, [text]);
  const shown = open === undefined ? api?.endpoints[0]?.id : open;
  return (
    <figure className="mx-auto min-h-96 w-full max-w-3xl rounded-xl bg-white p-5 text-zinc-900 shadow-[0_24px_48px_-12px_rgb(0_0_0/.4)] sm:p-8">
      <figcaption className="mb-4 flex flex-wrap items-baseline justify-between gap-x-4">
        <span className="font-display text-xl font-bold">{api?.title ?? "\u00a0"}</span>
        <span role="status" className="text-sm text-zinc-600">{wrong ? "Not finished yet, so this is how it was" : api && `${api.endpoints.length} endpoint${api.endpoints.length === 1 ? "" : "s"}`}</span>
      </figcaption>
      <ul data-build="blocks">
        {api?.endpoints.map((e) => {
          const on = shown === e.id;
          return (
            <li key={e.id} className="border-t border-zinc-200">
              <button type="button" aria-expanded={on} onClick={() => setOpen(on ? null : e.id)} className="grid min-h-13 w-full cursor-pointer grid-cols-[3.75rem_minmax(0,1fr)_auto] items-center gap-x-3 py-2.5 text-left outline-none hover:bg-zinc-50 focus-visible:ring-3 focus-visible:ring-api-field/50">
                <span className={`rounded-md py-1 text-center font-mono text-xs font-semibold ${LOOK[e.method]}`}>{e.method === "delete" ? "DEL" : e.method.toUpperCase()}</span>
                <span className="min-w-0"><span className="block font-medium">{e.title}</span><code className="block truncate font-mono text-[13px] text-zinc-600">{e.path}</code></span>
                <ChevronDown aria-hidden className={`size-5 text-zinc-500 transition-transform duration-300 motion-reduce:transition-none ${on ? "rotate-180" : ""}`} />
              </button>
              <div inert={!on} className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out motion-reduce:transition-none ${on ? "grid-rows-[1fr]" : "grid-rows-[0fr] opacity-0"}`}>
                <div className="overflow-hidden">
                  <dl className="grid gap-x-8 gap-y-4 pt-1 pb-5 text-sm sm:grid-cols-2 sm:pl-[4.5rem]">
                    <div>
                      <dt className="mb-1.5 font-semibold">It needs</dt>
                      {e.inputs.length ? e.inputs.map((p) => <dd key={p.name} className="py-0.5"><code className="font-mono">{p.name}</code> <span className="text-zinc-600">{p.where}{p.needed ? "" : ", if you like"}</span></dd>) : <dd className="py-0.5 text-zinc-600">Nothing more</dd>}
                    </div>
                    <div>
                      <dt className="mb-1.5 font-semibold">It answers</dt>
                      {e.answers.map((a) => <dd key={a.code} className="flex items-baseline gap-2 py-0.5"><code className={`font-mono font-semibold ${/^[45]/.test(a.code) ? "text-red-700" : "text-emerald-700"}`}>{a.code}</code> {a.text}</dd>)}
                    </div>
                  </dl>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </figure>
  );
}
