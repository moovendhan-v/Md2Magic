import { ArrowRight, GitCommitHorizontal } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { DatabasePreview } from "@/components/preview-database";
import { Button } from "@/components/ui/button";

const table = (name: string, note: string, rows: string[]) => `Table ${name} {\n${rows.map((r) => `  ${r}`).join("\n")}\n  Note: '${note}'\n}`;
const USERS = "People who can buy without typing their address again.";
const ORDERS = "One purchase. After it is paid, only its status changes.";
const REFUNDS = "Money that went back. An order can have several, because people return one thing at a time.";

const VERSIONS: { when: string; what: string; text: string }[] = [
  { when: "March", what: "Orders and people", text: [table("users", USERS, ["id bigint [pk]", "email text"]), table("orders", ORDERS, ["id bigint [pk]", "user_id bigint [ref: > users.id]", "status text"])].join("\n") },
  { when: "June", what: "Save the total", text: [table("users", USERS, ["id bigint [pk]", "email text"]), table("orders", ORDERS, ["id bigint [pk]", "user_id bigint [ref: > users.id]", "status text", "total_cents int"])].join("\n") },
  { when: "Today", what: "Pay money back", text: [table("users", USERS, ["id bigint [pk]", "email text"]), table("orders", ORDERS, ["id bigint [pk]", "user_id bigint [ref: > users.id]", "status text", "total_cents int"]), table("refunds", REFUNDS, ["id bigint [pk]", "order_id bigint [ref: > orders.id]", "amount_cents int", "reason text"])].join("\n") },
];
const EVERY = 2600;

const FACTS = [
  ["The reason is in the file", "One line under each table says why it is there. Tables without a reason are listed, so you know what to ask."],
  ["Relations in plain words", "“An order belongs to one user. A user can have many orders.” Nobody has to read arrows."],
  ["Private data is marked", "See which columns hold personal data, before somebody copies them into a log."],
];

/** A database as it grew, version by version, and why each table is there. */
export function WhyTables() {
  const box = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(0);
  const [auto, setAuto] = useState(() => !matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [inSight, setInSight] = useState(false);
  useEffect(() => {
    const watch = new IntersectionObserver((seen) => setInSight(seen.at(-1)!.isIntersecting), { rootMargin: "-30% 0px" });
    if (box.current) watch.observe(box.current);
    return () => watch.disconnect();
  }, []);
  // Once through the versions. It stays at the newest one.
  useEffect(() => {
    if (!auto || !inSight || at === VERSIONS.length - 1) return;
    const timer = setTimeout(() => setAt(at + 1), EVERY);
    return () => clearTimeout(timer);
  }, [auto, inSight, at]);
  return (
    <div className="grid gap-3 lg:grid-cols-[minmax(0,1.9fr)_minmax(0,1fr)]">
      <div ref={box} onPointerDown={() => setAuto(false)} onKeyDown={() => setAuto(false)} className="flex min-w-0 flex-col rounded-2xl bg-db-field p-5 text-white sm:p-7">
        <div role="group" aria-label="Version" className="mb-5 grid grid-cols-3 gap-2">
          {VERSIONS.map((v, i) => (
            <button key={v.when} type="button" aria-pressed={at === i} onClick={() => setAt(i)} className={`min-w-0 rounded-lg px-3 py-2.5 text-left outline-none transition-colors duration-300 focus-visible:ring-3 focus-visible:ring-white sm:px-4 ${at === i ? "bg-white text-zinc-950" : "bg-black/25 hover:bg-black/40"}`}>
              <span className="flex items-center gap-1.5 font-semibold"><GitCommitHorizontal className="size-4 max-sm:hidden" aria-hidden /> {v.when}</span>
              <span className="block text-sm leading-snug">{v.what}</span>
            </button>
          ))}
        </div>
        <div className="grid flex-1 content-center lg:min-h-96"><DatabasePreview key={at} text={VERSIONS[at].text} was={at ? VERSIONS[at - 1].text : undefined} className="max-w-none shadow-none" /></div>
      </div>
      <div className="flex min-w-0 flex-col rounded-2xl border bg-card p-5 sm:p-7">
        <dl className="space-y-6">
          {FACTS.map(([title, text]) => <div key={title}><dt className="text-lg font-semibold tracking-tight">{title}</dt><dd className="mt-1.5 leading-relaxed text-muted-foreground">{text}</dd></div>)}
        </dl>
        <Button size="lg" className="mt-8 h-12 self-start px-5 text-base lg:mt-auto" asChild><a href="https://db.md2magic.cybertechmind.com/?example">Open a real one <ArrowRight /></a></Button>
      </div>
    </div>
  );
}
