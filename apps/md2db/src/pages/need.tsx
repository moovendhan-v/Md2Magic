import { ArrowRight } from "lucide-react";
import { useEffect, useState } from "react";
import { To } from "@/components/bits";
import { Closing, FIELD_BUTTON, Footer, Hero, MAIN_BUTTON, Nav, Points, Questions, Section, useDarkPage, WIDE } from "@/components/front";
import { type Address, go } from "@/lib/address";
import { NEED } from "@/lib/need";
import { kindOfText, read } from "@/lib/source";
import { keepDraft } from "@/lib/use-db";

const REPO = "https://github.com/moovendhan-v/Md2Magic/tree/main/apps/md2db";
const EXAMPLE: Address = { place: { from: "example" }, view: "diagram" };
const SQL = `CREATE TABLE customers (
  id bigint PRIMARY KEY,
  email text NOT NULL UNIQUE
);

CREATE TABLE orders (
  id bigint PRIMARY KEY,
  customer_id bigint NOT NULL REFERENCES customers (id),
  ordered_at timestamptz NOT NULL
);

CREATE TABLE order_items (
  id bigint PRIMARY KEY,
  order_id bigint NOT NULL REFERENCES orders (id),
  name text NOT NULL,
  price_cents integer NOT NULL
);
`;

/** SQL becomes a diagram. */
export function NeedPage() {
  const [text, setText] = useState(SQL);
  const [wrong, setWrong] = useState("");
  const [busy, setBusy] = useState(false);
  useDarkPage();
  useEffect(() => { document.title = NEED.title; }, []);
  const draw = async () => {
    setBusy(true);
    const kind = kindOfText(text);
    const { schema, problems = [] } = await read(text, kind).catch((e: Error): Awaited<ReturnType<typeof read>> => ({ problems: [{ message: e.message, line: 0 }] }));
    setBusy(false);
    if (!schema?.tables.length) return setWrong(problems[0] ? `${problems[0].line ? `Line ${problems[0].line}: ` : ""}${problems[0].message}` : "There is no table in this text. Paste the CREATE TABLE statements.");
    if (!keepDraft({ name: `schema.${kind}`, kind, text })) return setWrong("This browser does not let the page keep the text. Allow it to store data, and try again.");
    go({ place: { from: "draft" }, view: "diagram" });
  };
  return (
    <div className="min-h-dvh bg-zinc-950 text-base text-zinc-50 selection:bg-emerald-300 selection:text-zinc-950">
      <Nav name="md2db" github={REPO} links={[["/", "Home"], ["/docs", "Documentation"], ["/about", "About"]]} />
      <main>
        <Hero title={NEED.heading} text={NEED.text}><a href="#paste" className={MAIN_BUTTON}>Paste your SQL</a></Hero>
        <div id="paste" className="scroll-mt-4 bg-field text-white">
          <div className={`${WIDE} space-y-4 py-5 sm:py-8`}>
            <textarea aria-label="Your SQL" spellCheck={false} value={text} onChange={(e) => { setText(e.target.value); setWrong(""); }} onFocus={(e) => text === SQL && e.target.select()} className="block h-80 w-full resize-y rounded-xl bg-zinc-950 p-5 font-mono text-[13px] leading-6 text-zinc-200 outline-none focus-visible:ring-3 focus-visible:ring-white lg:h-[26rem]" />
            <div className="flex flex-wrap items-center justify-between gap-4">
              <p role="status">{wrong || "This is an example. Put your own SQL in its place."}</p>
              <button type="button" disabled={busy || !text.trim()} onClick={() => void draw()} className={`${FIELD_BUTTON} disabled:opacity-70`}>{busy ? "Reading it" : "Draw the diagram"} <ArrowRight className="size-4" /></button>
            </div>
          </div>
        </div>
        <Section title="What you get" text="The diagram is made from the SQL alone. There is nothing to drag into place first."><Points items={NEED.points} /></Section>
        <Questions items={NEED.faq} />
        <Closing title="See a finished one"><To to={EXAMPLE} className={MAIN_BUTTON}>Open the example <ArrowRight className="size-4" /></To></Closing>
      </main>
      <Footer name="md2db" links={[["/", "Home"], ["/docs", "Documentation"], [REPO, "GitHub"]]} />
    </div>
  );
}
