import { Link } from "@tanstack/react-router";
import { ArrowRight, Check, Copy, Link2, Play, Sparkles } from "lucide-react";
import { Tabs } from "radix-ui";
import { useEffect, useRef, useState } from "react";
import { DiagramPreview } from "@/components/preview-diagram";
import { Button } from "@/components/ui/button";

const SITE = "https://md2magic.cybertechmind.com";
const WAYS = [
  { id: "code", name: "Claude Code", say: "Run this once. Then ask for anything you want to understand.", copy: `mkdir -p ~/.claude/skills/md2magic && curl -sS ${SITE}/skill.md -o ~/.claude/skills/md2magic/SKILL.md` },
  { id: "npx", name: "npx", say: "For Cursor, Claude Desktop and others that start MCP servers with a command.", copy: `{ "mcpServers": { "md2magic": {\n  "command": "npx",\n  "args": ["-y", "mcp-remote",\n    "${SITE}/api/mcp"]\n} } }` },
  { id: "apps", name: "Web apps", say: "In claude.ai or ChatGPT, add a custom connector (MCP server) with this address. It needs no login, and it is not a page to open.", copy: `${SITE}/api/mcp` },
  { id: "any", name: "Any chat", say: "Paste this, and write what you want to understand.", copy: `Read ${SITE}/skill.md and follow it.\nI want to understand: ` },
];
const ASKS = [
  { ask: "Teach me how HTTPS works", title: "How HTTPS works", text: 'you "Browser" [icon: client]\nsite "Website" [icon: server]\nkey "Shared key" [icon: vpc]\nyou -> site : hello\nsite -> key' },
  { ask: "How does our checkout work?", title: "Checkout, step by step", text: 'shop "Shop" [icon: client]\napi "Checkout API" [icon: api]\ndb "Orders" [icon: db]\nqueue "Emails" [icon: queue]\nshop -> api\napi -> db\napi -> queue' },
  { ask: "I don't get database replicas", title: "Replicas, explained", text: 'app "App" [icon: api]\nmain "Primary" [icon: db]\ncopy "Replica" [icon: db]\napp -> main : write\nmain -> copy : copy' },
];
/** Typing the question, thinking, the link, and the page: how long each is on the screen. */
const TYPE = 38, THINK = 900, READ = 4200;

/** A question is typed, a link comes back, and the page opens. It shows three of them in turn. */
function Asking() {
  const box = useRef<HTMLDivElement>(null);
  const [calm] = useState(() => matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [inSight, setInSight] = useState(false);
  const [turn, setTurn] = useState(0);
  const { ask, title, text } = ASKS[turn];
  const [at, setAt] = useState(calm ? 1000 : 0);
  const done = at >= ask.length + 1;
  useEffect(() => {
    const watch = new IntersectionObserver((seen) => setInSight(seen.at(-1)!.isIntersecting), { threshold: 0.4 });
    if (box.current) watch.observe(box.current);
    return () => watch.disconnect();
  }, []);
  useEffect(() => {
    if (calm || !inSight) return;
    const timer = setTimeout(() => {
      if (!done) return setAt(at + 1);
      setTurn((turn + 1) % ASKS.length);
      setAt(0);
    }, done ? READ : at < ask.length ? TYPE : THINK);
    return () => clearTimeout(timer);
  }, [calm, inSight, at, done, turn, ask]);
  return (
    <div ref={box} role="img" aria-label={`Someone asks an AI "${ask}", and gets a link to a page with a diagram`} className="flex min-w-0 flex-col gap-3 overflow-hidden rounded-2xl bg-slides-field p-5 text-white sm:p-7">
      <p aria-hidden className="min-h-11 w-fit max-w-full self-end rounded-2xl rounded-br-md bg-white px-4 py-2.5 font-medium text-zinc-950">{ask.slice(0, at)}{!done && <span className="ml-0.5 inline-block h-4 w-0.5 translate-y-0.5 animate-pulse bg-current" />}</p>
      <div aria-hidden className={`flex w-fit max-w-full items-center gap-2 rounded-2xl rounded-bl-md bg-black/25 px-4 py-2.5 transition-opacity duration-300 ${at >= ask.length ? "" : "opacity-0"}`}>
        {done ? <><Link2 className="size-4 shrink-0" /><span className="truncate font-mono text-sm underline underline-offset-4">md2magic…/s/k3Qw9</span></> : <><Sparkles className="size-4 shrink-0 animate-pulse" /> Writing the page</>}
      </div>
      <div aria-hidden className={`mt-1 flex-1 rounded-xl bg-white p-5 text-zinc-950 transition-all duration-700 ease-[cubic-bezier(.3,1.25,.5,1)] motion-reduce:transition-none sm:p-6 ${done ? "building" : "translate-y-10 scale-95 opacity-0"}`}>
        <div className="flex items-center justify-between gap-3">
          <p className="truncate font-display text-xl font-bold">{title}</p>
          <span className="flex shrink-0 items-center gap-1.5 rounded-lg bg-zinc-950 px-3 py-1.5 text-sm font-medium text-white"><Play className="size-3.5 fill-current" /><span className="max-sm:hidden">Take a tour</span></span>
        </div>
        <div className="mt-5 grid h-52 place-items-center [&>svg]:h-full">{done && <DiagramPreview bare text={text} />}</div>
      </div>
    </div>
  );
}

export function CopyIt({ text }: { text: string }) {
  const [state, setState] = useState<"" | "Copied" | "Could not copy">("");
  const copy = async () => {
    setState(await navigator.clipboard.writeText(text).then(() => "Copied" as const, () => "Could not copy" as const));
    setTimeout(() => setState(""), 2500);
  };
  return <Button size="lg" className="h-11 px-5" onClick={() => void copy()}>{state === "Copied" ? <Check /> : <Copy />} <span aria-live="polite">{state || "Copy"}</span></Button>;
}

/** How an AI explains something as a page, and how to teach it that. */
export function Learn() {
  return (
    <div className="grid gap-3 lg:grid-cols-2">
      <Asking />
      <Tabs.Root defaultValue="code" className="flex min-w-0 flex-col rounded-2xl border bg-card p-5 sm:p-7">
        <Tabs.List aria-label="Which AI you use" className="flex gap-1 rounded-xl border p-1">
          {WAYS.map((w) => <Tabs.Trigger key={w.id} value={w.id} className="h-10 flex-1 rounded-lg px-1 text-sm font-medium whitespace-nowrap text-muted-foreground outline-none transition-colors duration-300 hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground sm:text-base">{w.name}</Tabs.Trigger>)}
        </Tabs.List>
        {WAYS.map((w) => (
          <Tabs.Content key={w.id} value={w.id} className="flex flex-1 flex-col animate-in fade-in-0 slide-in-from-bottom-2 pt-6 outline-none duration-300 motion-reduce:animate-none">
            <p className="text-lg leading-relaxed">{w.say}</p>
            <pre className="mt-4 rounded-xl bg-zinc-950 p-4 font-mono text-[13px] leading-6 break-words whitespace-pre-wrap text-zinc-200 sm:min-h-38">{w.copy}</pre>
            <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2">
              <CopyIt text={w.copy} />
              <a href="/view?example=https" className="flex min-h-11 items-center gap-1.5 rounded-md font-medium underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50">See an example page <ArrowRight className="size-4" aria-hidden /></a>
            </div>
          </Tabs.Content>
        ))}
        <p className="mt-6 text-sm leading-relaxed text-muted-foreground">In Claude Code, the page opens on your computer and is stored nowhere. A short link, to send it to others, works for 30 days. Can your AI not make pages? <a href="/view" className="text-foreground underline underline-offset-4">Paste what it wrote</a>. More in the <Link to="/docs/$page" params={{ page: "ai-tools" }} className="text-foreground underline underline-offset-4">documentation</Link>.</p>
      </Tabs.Root>
    </div>
  );
}
