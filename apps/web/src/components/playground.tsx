import { ArrowRight, ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from "lucide-react";
import { Tabs } from "radix-ui";
import { type CSSProperties, useEffect, useRef, useState } from "react";
import { ApiPreview } from "@/components/preview-api";
import { DatabasePreview } from "@/components/preview-database";
import { DiagramPreview } from "@/components/preview-diagram";
import { DocumentPreview } from "@/components/preview-document";
import { FilmPreview } from "@/components/preview-film";
import { ImagePreview } from "@/components/preview-image";
import { SlidePreview, slidesOf } from "@/components/preview-slide";
import { SUITE, type SuiteId } from "@/lib/products";

const SAMPLES: Record<SuiteId, { file: string; source: string }> = {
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

^ Launch review
## What's next

- Open the beta to every team
- Add Apple Pay and Google Pay
- Retire the old checkout`,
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
  queue "Emails" [icon: aws-sqs]
}

shop -> api : HTTPS
api -> db
api -> queue`,
  },
  db: {
    file: "checkout.dbml",
    source: `Table orders {
  id bigint [pk]
  status text
  total_cents int
  Note: 'One purchase. After it is paid, only its status changes.'
}

Table payments {
  id bigint [pk]
  order_id bigint [ref: > orders.id]
  paid_at timestamp
  Note: 'Every try to pay, also those the bank refused.'
}

Table order_items {
  id bigint [pk]
  order_id bigint [ref: > orders.id]
  price_cents int
  Note: 'The price is saved again, so an old invoice never changes.'
}`,
  },
  api: {
    file: "checkout.yaml",
    source: `openapi: 3.1.0
info: { title: Checkout API, version: "2" }
paths:
  /orders:
    post:
      summary: Place an order
      parameters:
        - { name: Idempotency-Key, in: header, required: true }
      responses:
        "201": { description: The new order }
        "402": { description: The card was refused }
    get:
      summary: List your orders
      parameters:
        - { name: status, in: query }
      responses:
        "200": { description: A page of orders }
  /orders/{id}:
    delete:
      summary: Cancel an order
      parameters:
        - { name: id, in: path, required: true }
      responses:
        "204": { description: It is cancelled }
        "409": { description: It was sent already }`,
  },
  video: {
    file: "release.md",
    source: `## From an idea to a release

1. :pencil: Write: On a branch
2. :git-pull-request: Review: By a second person
3. :flask-conical: Test: By itself
4. :rocket: Release: To everybody

@say You write your idea on a branch.
@say Someone else reads it.
@say The checks run by themselves.
@say And then it goes to everybody.`,
  },
  image: {
    file: "launch.md",
    source: `---
sizes: story, square, youtube
accent: "#e879f9"
handle: "@yourname"
---

# Checkout 2 is **here**

@label Open source

Pay in one step, in every shop

@button Try it now`,
  },
};

/** How long each is shown, after it has built itself up. */
const SHOWN = 1000;
const BUILT = 900;

/** Text on the left, what it becomes on the right. The previews are small stand-ins for the real apps. */
export function Playground({ linkTo }: { linkTo: (id: SuiteId) => string | undefined }) {
  const [{ active, before }, setPlace] = useState<{ active: SuiteId; /** Stays below while the next one covers it. */ before?: SuiteId }>({ active: "docs" });
  /** They follow each other until someone chooses or writes something. */
  const [auto, setAuto] = useState(() => !matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [inSight, setInSight] = useState(false);
  const [held, setHeld] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const go = (id: SuiteId) => setPlace((p) => (p.active === id ? p : { active: id, before: p.active }));
  const running = auto && inSight && !held;
  useEffect(() => {
    const watch = new IntersectionObserver((seen) => setInSight(seen.at(-1)!.isIntersecting), { rootMargin: "-25% 0px" });
    if (box.current) watch.observe(box.current);
    return () => watch.disconnect();
  }, []);
  useEffect(() => {
    if (!running) return;
    const timer = setTimeout(() => go(SUITE[(SUITE.findIndex((p) => p.id === active) + 1) % SUITE.length].id), BUILT + SHOWN);
    return () => clearTimeout(timer);
  }, [running, active]);
  // Once it is built, what is typed appears without a show.
  useEffect(() => {
    if (!before) return;
    const timer = setTimeout(() => setPlace((p) => ({ active: p.active })), BUILT + 500);
    return () => clearTimeout(timer);
  }, [active, before]);
  const [texts, setTexts] = useState<Partial<Record<SuiteId, string>>>({});
  return (
    <Tabs.Root ref={box} value={active} onValueChange={(v) => { setAuto(false); go(v as SuiteId); }}>
      <div className="mx-auto flex max-w-7xl items-center gap-2 px-4 sm:px-8">
        <Tabs.List aria-label="What to make" className="flex flex-1 gap-1 sm:gap-2">
          {SUITE.map((p) => (
            <Tabs.Trigger
              key={p.id}
              value={p.id}
              aria-label={p.makes}
              className={`relative flex h-13 min-w-0 flex-1 items-center justify-center gap-2 overflow-hidden rounded-t-xl px-1 max-lg:data-[state=active]:flex-none max-lg:data-[state=active]:px-4 font-medium outline-none transition-colors duration-500 focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-inset lg:flex-none lg:px-4 xl:px-5 ${active === p.id ? p.field : "bg-muted text-muted-foreground hover:text-foreground"}`}
            >
              <p.icon className={`size-4.5 shrink-0 ${active === p.id ? "max-sm:hidden" : ""}`} aria-hidden /> <span className={active === p.id ? "" : "max-lg:hidden"}>{p.makes}</span>
              {running && active === p.id && <span aria-hidden className="filling absolute inset-x-0 top-0 h-1 origin-left bg-current" style={{ animationDuration: `${BUILT + SHOWN}ms` }} />}
            </Tabs.Trigger>
          ))}
        </Tabs.List>
        <button type="button" onClick={() => setAuto(!auto)} aria-label={auto ? "Stop switching" : "Switch by itself"} title={auto ? "Stop switching" : "Switch by itself"} className="grid size-10 shrink-0 place-items-center rounded-full text-muted-foreground outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50">{auto ? <Pause className="size-4" aria-hidden /> : <Play className="size-4" aria-hidden />}</button>
      </div>
      {/* All lie on each other, so the page below stays where it is. */}
      <div className="grid overflow-hidden" onPointerEnter={(e) => e.pointerType === "mouse" && setHeld(true)} onPointerLeave={() => setHeld(false)} onFocus={() => setHeld(true)} onBlur={() => setHeld(false)} onClick={(e) => (e.target as Element).closest("button") && setAuto(false)}>
      {SUITE.map((p, n) => {
        const sample = SAMPLES[p.id];
        const text = texts[p.id] ?? sample.source;
        const link = linkTo(p.id);
        return (
          <Tabs.Content key={p.id} value={p.id} forceMount inert={active !== p.id} tabIndex={-1} style={{ "--from": `${8 + n * 10}%` } as CSSProperties} className={`${p.field} col-start-1 row-start-1 min-w-0 outline-none ${active === p.id ? `z-2 ${before ? "wipe building" : ""}` : before === p.id ? "z-1" : "invisible"}`}>
            <div className="mx-auto max-w-7xl px-4 py-5 sm:px-8 sm:py-8">
              <div className="grid gap-5 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-8">
                <div className="flex min-w-0 flex-col overflow-hidden rounded-xl bg-zinc-950 text-zinc-200 ring-white focus-within:ring-3">
                  <div className="flex h-11 items-center justify-between pr-2 pl-5 font-mono text-[13px] text-zinc-400">
                    {sample.file}
                    {text !== sample.source && (
                      <button type="button" onClick={() => setTexts({ ...texts, [p.id]: undefined })} className="flex h-8 items-center gap-1.5 rounded-md px-2 font-sans outline-none hover:text-white focus-visible:ring-2 focus-visible:ring-white">
                        <RotateCcw className="size-3.5" aria-hidden /> Start over
                      </button>
                    )}
                  </div>
                  <Editor label={`${sample.file}, edit it to change the ${p.make}`} text={text} accent={p.accent} onChange={(v) => { setAuto(false); setTexts({ ...texts, [p.id]: v }); }} />
                </div>
                <div role="region" aria-label="Preview" className="grid min-w-0 content-center lg:min-h-[27rem]">
                  <div>
                    {p.id === "docs" && <DocumentPreview text={text} />}
                    {p.id === "slides" && <Deck text={text} />}
                    {p.id === "arch" && <DiagramPreview text={text} />}
                    {p.id === "db" && <DatabasePreview text={text} />}
                    {p.id === "api" && <ApiPreview text={text} />}
                    {p.id === "video" && <FilmPreview text={text} />}
                    {p.id === "image" && <ImagePreview text={text} />}
                  </div>
                </div>
              </div>
              <div className="mt-5 flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
                <p>Go on, change the text. The {p.make} follows as you type.</p>
                {link && <a href={link} className="flex min-h-11 items-center gap-1.5 rounded-md font-semibold underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-current">Do more in {p.name} <ArrowRight className="size-4" aria-hidden /></a>}
              </div>
            </div>
          </Tabs.Content>
        );
      })}
      </div>
    </Tabs.Root>
  );
}

function Deck({ text }: { text: string }) {
  const slides = slidesOf(text);
  const [at, setAt] = useState(0);
  const index = Math.min(at, slides.length - 1);
  const step = "grid size-11 place-items-center rounded-full outline-none hover:bg-white/15 focus-visible:ring-3 focus-visible:ring-white disabled:opacity-40";
  return (
    <>
      <SlidePreview text={slides[index]} />
      <div className="mt-3 flex items-center justify-center gap-3">
        <button type="button" className={step} aria-label="Previous slide" disabled={index === 0} onClick={() => setAt(index - 1)}><ChevronLeft className="size-5" /></button>
        <span className="text-sm tabular-nums" aria-live="polite">Slide {index + 1} of {slides.length}</span>
        <button type="button" className={step} aria-label="Next slide" disabled={index >= slides.length - 1} onClick={() => setAt(index + 1)}><ChevronRight className="size-5" /></button>
      </div>
    </>
  );
}

/** A textarea with see-through text over the same text in colour. Both share one grid cell, so they grow and scroll together. */
function Editor({ label, text, accent, onChange }: { label: string; text: string; accent: string; onChange: (v: string) => void }) {
  const same = "col-start-1 row-start-1 m-0 px-5 pb-6 font-mono text-base leading-6 whitespace-pre sm:text-sm sm:leading-6";
  return (
    <div className="grid max-h-[26rem] min-h-64 flex-1 overflow-auto lg:max-h-none">
      <pre aria-hidden className={same}>
        {text.split("\n").map((line, i) => (
          <span key={i} data-build="line" style={{ "--n": i } as CSSProperties} className={/^\s*(#|\^|:::|---|>|\||diagram |title |direction |group |\}|Table |openapi:|info:|paths:|  \/)/.test(line) ? accent : undefined}>{line}{"\n"}</span>
        ))}
      </pre>
      <textarea
        aria-label={label}
        value={text}
        maxLength={4000}
        onChange={(e) => onChange(e.target.value)}
        spellCheck={false}
        autoCapitalize="off"
        autoComplete="off"
        className={`${same} resize-none overflow-hidden bg-transparent text-transparent caret-white outline-none selection:bg-white/25`}
      />
    </div>
  );
}
