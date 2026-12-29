import { Link } from "@tanstack/react-router";
import { ArrowRight, Sparkles, Wrench } from "lucide-react";
import { Tabs } from "radix-ui";
import { useEffect, useRef, useState } from "react";
import { CopyIt } from "@/components/learn";
import { Button } from "@/components/ui/button";

/** From the example of md2api: what changed in it since its third version. */
const ROWS: { method: string; title: string; kind?: "new" | "changed"; why?: string }[] = [
  { method: "GET", title: "List your parcels", kind: "changed", why: "An answer can be of a new kind: locker" },
  { method: "POST", title: "Send a parcel", kind: "changed", why: "The header Idempotency-Key has to be sent now" },
  { method: "DEL", title: "Cancel a parcel" },
  { method: "GET", title: "Get the label to print" },
  { method: "POST", title: "Add a photo" },
  { method: "QUERY", title: "Ask for a price", kind: "changed", why: "weight_g was up to 50000, and is up to 30000" },
  { method: "GET", title: "Find lockers nearby", kind: "new" },
  { method: "GET", title: "Follow a parcel live", kind: "new" },
];
const COLOR: Record<string, string> = { GET: "text-emerald-700", POST: "text-blue-700", DEL: "text-red-700", QUERY: "text-zinc-600" };
const PLAN = [
  ["Correct", "POST /parcels"],
  ["Correct", "QUERY /prices"],
  ["New", "GET /lockers"],
  ["New", "GET /parcels/{parcel_id}/events"],
];
const WAYS = [
  { id: "mcp", name: "MCP", say: "One server for all apps. Your AI finds the tool it needs. In Claude Code:", copy: "claude mcp add md2magic-all -- npx -y @cybertechmind/md2magic" },
  { id: "utcp", name: "UTCP", say: "Your agent calls the same tools itself. Run this in your project:", copy: "npx -y @cybertechmind/md2magic utcp init" },
  { id: "command", name: "Terminal", say: "No AI tool that connects? Print the plan, and paste it into any chat.", copy: "npx -y @cybertechmind/md2magic-api plan" },
];

/** Only what is new in an API, for people and for their AI. */
export function WhatsNew() {
  const box = useRef<HTMLDivElement>(null);
  const [only, setOnly] = useState(false);
  const [touched, setTouched] = useState(false);
  // It switches itself on once, so that people see what it does. The tour of the page does it itself.
  useEffect(() => {
    if (touched || !box.current) return;
    let timer: ReturnType<typeof setTimeout>;
    const watch = new IntersectionObserver((seen) => { if (seen.at(-1)!.isIntersecting) { watch.disconnect(); timer = setTimeout(() => document.body.hasAttribute("data-touring") || setOnly(true), 1200); } }, { threshold: 0.5 });
    watch.observe(box.current);
    return () => { watch.disconnect(); clearTimeout(timer); };
  }, [touched]);
  return (
    <div className="grid gap-3 lg:grid-cols-2">
      <div ref={box} className="flex min-w-0 flex-col rounded-2xl bg-api-field p-5 sm:p-7">
        <div className="flex-1 rounded-xl bg-white p-4 text-zinc-950 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="font-display text-xl font-bold">Parcel API</p>
            <button type="button" role="switch" aria-checked={only} onClick={() => { setTouched(true); setOnly(!only); }} className="flex min-h-11 items-center gap-3 rounded-lg border border-zinc-300 px-3.5 font-medium outline-none hover:bg-zinc-100 focus-visible:ring-3 focus-visible:ring-api-field/50">
              <span aria-hidden className={`flex h-5 w-9 items-center rounded-full p-0.5 transition-colors ${only ? "bg-api-field" : "bg-zinc-400"}`}><span className={`size-4 rounded-full bg-white transition-transform motion-reduce:transition-none ${only ? "translate-x-4" : ""}`} /></span>
              Only new and changed
            </button>
          </div>
          <ul className="mt-3">
            {ROWS.map((r) => {
              const gone = only && !r.kind;
              return (
                <li key={r.title} aria-hidden={gone} className={`grid transition-all duration-500 ease-out motion-reduce:transition-none ${gone ? "grid-rows-[0fr] opacity-0" : "grid-rows-[1fr]"}`}>
                  <div className="overflow-hidden">
                    <div className="grid grid-cols-[3.25rem_minmax(0,1fr)_auto] items-baseline gap-x-2 border-t border-zinc-200 py-2.5">
                      <span className={`font-mono text-xs font-semibold ${COLOR[r.method]}`}>{r.method}</span>
                      <span className="font-medium">{r.title}</span>
                      <span className={`rounded-md px-2 py-0.5 text-xs font-medium transition-opacity duration-500 ${r.kind === "new" ? "bg-emerald-100 text-emerald-900" : "bg-amber-100 text-amber-900"} ${only && r.kind ? "" : "opacity-0"}`}>{r.kind === "new" ? "New" : "Update"}</span>
                      {r.why && <span aria-hidden={!only} className={`col-start-2 col-end-4 grid text-sm text-zinc-600 transition-all duration-500 motion-reduce:transition-none ${only ? "grid-rows-[1fr]" : "grid-rows-[0fr] opacity-0"}`}><span className="overflow-hidden">{r.why}</span></span>}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
        <Button size="lg" className="mt-5 h-12 self-start bg-zinc-950 px-5 text-base text-white hover:bg-zinc-800" asChild><a href="https://api.md2magic.cybertechmind.com/?example&new=b90b804912a56f18fb7c31bf69aeef3fa38d0dd8">Try it on the example <ArrowRight /></a></Button>
      </div>

      <div className="flex min-w-0 flex-col rounded-2xl border bg-card p-5 sm:p-7">
        <p className="w-fit max-w-full self-end rounded-2xl rounded-br-md bg-primary px-4 py-2.5 font-medium text-primary-foreground">What is new in the API? Update our code.</p>
        <div className="mt-3 w-fit max-w-full rounded-2xl rounded-bl-md bg-muted px-4 py-3">
          <p className="flex items-center gap-2 font-mono text-sm text-muted-foreground"><Wrench className="size-4 shrink-0" aria-hidden /> api.integration_plan</p>
          <ul className="mt-2.5 space-y-1.5">{PLAN.map(([what, id]) => <li key={id} className="flex flex-wrap items-baseline gap-x-2"><span className="font-medium">{what}</span> <code className="font-mono text-sm [overflow-wrap:anywhere]">{id}</code></li>)}<li className="text-muted-foreground">and 4 more</li></ul>
          <p className="mt-2.5 flex items-center gap-2 text-muted-foreground"><Sparkles className="size-4 shrink-0" aria-hidden /> It looks for your calls first, then changes them.</p>
        </div>
        <Tabs.Root defaultValue="mcp" className="mt-auto flex flex-col pt-7">
          <Tabs.List aria-label="How your AI gets it" className="flex gap-1 rounded-xl border p-1">
            {WAYS.map((w) => <Tabs.Trigger key={w.id} value={w.id} className="h-10 flex-1 rounded-lg px-1 text-sm font-medium whitespace-nowrap text-muted-foreground outline-none transition-colors duration-300 hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground sm:text-base">{w.name}</Tabs.Trigger>)}
          </Tabs.List>
          {WAYS.map((w) => (
            <Tabs.Content key={w.id} value={w.id} className="pt-5 outline-none">
              <p className="leading-relaxed sm:min-h-13">{w.say}</p>
              <pre className="mt-3 rounded-xl bg-zinc-950 p-4 font-mono text-[13px] leading-6 break-words whitespace-pre-wrap text-zinc-200 sm:min-h-20">{w.copy}</pre>
              <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2">
                <CopyIt text={w.copy} />
                <Link to="/docs/$page" params={{ page: "apis" }} className="flex min-h-11 items-center gap-1.5 rounded-md font-medium underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50">How it works <ArrowRight className="size-4" aria-hidden /></Link>
              </div>
            </Tabs.Content>
          ))}
        </Tabs.Root>
      </div>
    </div>
  );
}
