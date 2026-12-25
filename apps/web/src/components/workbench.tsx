import { ArrowRight, Database, type LucideIcon, Lock, Server, Smartphone, Zap } from "lucide-react";
import type { ReactNode } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PRODUCTS, type ProductId } from "@/lib/products";

/** The same project written for each product: its source on the left, what comes out on the right. */
const SAMPLES: Record<ProductId, { file: string; source: string; result: ReactNode }> = {
  docs: {
    file: "checkout.md",
    source: `# Checkout service

Takes a cart, charges the card and
**confirms the order** in one request.

## Limits

| Plan   | Requests   |
| ------ | ---------- |
| Free   | 1,000 / mo |
| Growth | Unlimited  |

> Retries are safe: every call
> carries an idempotency key.`,
    result: <DocumentResult />,
  },
  slides: {
    file: "checkout-deck.md",
    source: `^ Launch review
## Why teams switch

:::cards cols=3
- lightning | Fast | Under 80 ms
- shield-check | Safe | PCI handled
- code | Typed | TS, Go, Python
:::

---

## What's next`,
    result: <SlideResult />,
  },
  arch: {
    file: "checkout.arch",
    source: `diagram architecture
title Checkout
direction right

shop "Shop" [icon: users]

group vpc "VPC" [icon: aws-vpc] {
  api "Checkout API" [icon: aws-ec2]
  db "Orders" [icon: aws-rds]
}

shop -> api : HTTPS
api -> db`,
    result: <DiagramResult />,
  },
};

export function Workbench() {
  return (
    <Tabs defaultValue="docs" className="gap-0 overflow-hidden rounded-2xl border bg-card shadow-xl shadow-black/5 dark:shadow-black/40">
      <div className="flex items-center justify-between gap-4 border-b px-3 py-2.5">
        <TabsList aria-label="What to make">
          {PRODUCTS.map((p) => (
            <TabsTrigger key={p.id} value={p.id} className="px-3"><p.icon className={p.color} /> {p.makes}</TabsTrigger>
          ))}
        </TabsList>
      </div>
      {PRODUCTS.map((p) => (
        <TabsContent key={p.id} value={p.id} className="grid md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
          <div className="border-b md:border-r md:border-b-0">
            <p className="px-5 pt-4 font-mono text-xs text-muted-foreground">{SAMPLES[p.id].file}</p>
            <pre className="overflow-x-auto px-5 pt-3 pb-6 font-mono text-[13px] leading-6"><Source text={SAMPLES[p.id].source} color={p.color} /></pre>
          </div>
          <div className="grid min-h-80 place-items-center bg-muted/60 p-5 sm:p-8 md:min-h-[27rem]">
            <div className="w-full animate-in fade-in-0 slide-in-from-bottom-2 duration-300 motion-reduce:animate-none">{SAMPLES[p.id].result}</div>
          </div>
        </TabsContent>
      ))}
    </Tabs>
  );
}

/** Lines that give the text its structure stand out in the product's colour. */
function Source({ text, color }: { text: string; color: string }) {
  return text.split("\n").map((line, i) => (
    <span key={i} className={/^(#|\^|:::|---|diagram|title|direction|group|\s*})/.test(line) ? `${color} font-medium` : undefined}>{line}{"\n"}</span>
  ));
}

function DocumentResult() {
  return (
    <article className="mx-auto max-w-sm rounded-sm bg-white px-8 py-9 text-[13px] leading-relaxed text-zinc-700 shadow-lg shadow-black/10">
      <p className="border-b-2 border-amber-600 pb-2 text-xl font-semibold tracking-tight text-zinc-950">Checkout service</p>
      <p className="mt-3">Takes a cart, charges the card and <strong className="text-zinc-950">confirms the order</strong> in one request.</p>
      <p className="mt-5 text-sm font-semibold text-zinc-950">Limits</p>
      <table className="mt-2 w-full text-left text-xs">
        <thead><tr className="bg-zinc-100 text-zinc-950"><th className="px-2 py-1.5">Plan</th><th className="px-2 py-1.5">Requests</th></tr></thead>
        <tbody>
          <tr className="border-b border-zinc-200"><td className="px-2 py-1.5">Free</td><td className="px-2 py-1.5 tabular-nums">1,000 / mo</td></tr>
          <tr className="border-b border-zinc-200"><td className="px-2 py-1.5">Growth</td><td className="px-2 py-1.5">Unlimited</td></tr>
        </tbody>
      </table>
      <p className="mt-5 bg-amber-50 px-3 py-2 text-xs text-amber-950">Retries are safe: every call carries an idempotency key.</p>
    </article>
  );
}

function SlideResult() {
  const cards: [LucideIcon, string, string][] = [[Zap, "Fast", "Under 80 ms"], [Lock, "Safe", "PCI handled"], [Smartphone, "Typed", "TS, Go, Python"]];
  return (
    <div className="mx-auto flex aspect-video w-full max-w-xl flex-col justify-center rounded-lg bg-zinc-950 p-[6%] text-zinc-50 shadow-lg shadow-black/20">
      <p className="text-[clamp(.6rem,1.5vw,.8rem)] font-medium text-blue-400">Launch review</p>
      <p className="mt-1 text-[clamp(1.1rem,3vw,1.9rem)] font-semibold tracking-tight">Why teams switch</p>
      <div className="mt-[5%] grid grid-cols-3 gap-[2.5%]">
        {cards.map(([Icon, title, text]) => (
          <div key={title} className="rounded-md bg-zinc-900 p-[10%] ring-1 ring-zinc-800">
            <Icon className="size-4 text-blue-400 sm:size-5" aria-hidden />
            <p className="mt-2 text-xs font-semibold sm:text-sm">{title}</p>
            <p className="text-[10px] text-zinc-400 sm:text-xs">{text}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function DiagramResult() {
  const node = (Icon: LucideIcon, label: string) => (
    <div className="flex w-20 flex-col items-center gap-2 rounded-lg border bg-card px-1 py-3 text-center text-[11px] font-medium shadow-sm sm:w-28 sm:text-xs">
      <Icon className="size-5 text-arch" aria-hidden /> {label}
    </div>
  );
  const arrow = (label?: string) => (
    <div className="relative flex min-w-6 flex-1 items-center text-arch">
      {label && <span className="absolute inset-x-0 -top-4 text-center font-mono text-[10px] text-muted-foreground max-sm:hidden">{label}</span>}
      <span className="h-px flex-1 bg-current" /><ArrowRight className="-ml-2 size-4" aria-hidden />
    </div>
  );
  return (
    <div className="mx-auto flex max-w-xl items-center">
      {node(Smartphone, "Shop")}
      {arrow("HTTPS")}
      <div className="relative flex flex-[2] items-center rounded-xl border border-dashed border-arch/60 bg-arch/5 px-3 pt-9 pb-4 sm:px-5">
        <span className="absolute top-2.5 left-3 text-[11px] font-medium text-arch sm:left-5">VPC</span>
        {node(Server, "Checkout API")}
        {arrow()}
        {node(Database, "Orders")}
      </div>
    </div>
  );
}
