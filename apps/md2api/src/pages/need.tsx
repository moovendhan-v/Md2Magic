import { ArrowRight, Download } from "lucide-react";
import { useDeferredValue, useEffect, useState } from "react";
import { To } from "@/components/bits";
import { Closing, Copied, FIELD_BUTTON, Footer, Hero, MAIN_BUTTON, Nav, Points, Questions, Section, useDarkPage, WIDE } from "@/components/front";
import { EXAMPLE } from "@/lib/address";
import { NEED } from "@/lib/need";
import { kindOfText, read } from "@/lib/source";
import { wholeApi } from "@/lib/words";

const REPO = "https://github.com/moovendhan-v/Md2Magic/tree/main/apps/md2api";
const SPEC = `openapi: 3.1.0
info:
  title: Parcel API
  version: 1.0.0
  description: Send parcels, and know where they are.
paths:
  /parcels/{id}:
    get:
      summary: See one parcel
      parameters:
        - name: id
          in: path
          required: true
          schema: { type: string }
      responses:
        "200":
          description: The parcel.
          content:
            application/json:
              schema: { $ref: "#/components/schemas/Parcel" }
        "404":
          description: There is no such parcel.
components:
  schemas:
    Parcel:
      type: object
      required: [id, status]
      properties:
        id: { type: string }
        status: { type: string, enum: [waiting, on_the_way, delivered] }
        weight_g: { type: integer, maximum: 30000 }
`;
const PANE = "h-80 w-full min-w-0 rounded-xl bg-zinc-950 p-5 font-mono text-[13px] leading-6 text-zinc-200 outline-none focus-visible:ring-3 focus-visible:ring-white lg:h-[32rem]";

/** An OpenAPI file becomes Markdown, while you type. */
export function NeedPage() {
  const [text, setText] = useState(SPEC);
  const late = useDeferredValue(text);
  const [made, setMade] = useState({ markdown: "", wrong: "" });
  useDarkPage();
  useEffect(() => { document.title = NEED.title; }, []);
  useEffect(() => {
    let old = false;
    read(late, kindOfText(late)).then(
      ({ api, problems }) => !old && setMade(api ? { markdown: wholeApi(api), wrong: "" } : { markdown: "", wrong: `Line ${problems[0].line}: ${problems[0].message}` }),
      (e: Error) => !old && setMade({ markdown: "", wrong: e.message }),
    );
    return () => { old = true; };
  }, [late]);
  const save = () => {
    const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(new Blob([made.markdown], { type: "text/markdown" })), download: "api.md" });
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
  return (
    <div className="min-h-dvh bg-zinc-950 text-base text-zinc-50 selection:bg-cyan-300 selection:text-zinc-950">
      <Nav name="md2api" github={REPO} links={[["/", "Home"], ["/docs", "Documentation"], ["/about", "About"]]} />
      <main>
        <Hero title={NEED.heading} text={NEED.text}><a href="#paste" className={MAIN_BUTTON}>Paste your file</a></Hero>
        <div id="paste" className="scroll-mt-4 bg-field text-white">
          <div className={`${WIDE} space-y-4 py-5 sm:py-8`}>
            <div className="grid gap-5 lg:grid-cols-2">
              <textarea aria-label="Your OpenAPI or Swagger file" spellCheck={false} value={text} onChange={(e) => setText(e.target.value)} onFocus={(e) => text === SPEC && e.target.select()} className={`${PANE} block resize-none`} />
              <pre tabIndex={0} role="region" aria-label="The Markdown" className={`${PANE} overflow-auto whitespace-pre-wrap`}>{made.markdown}</pre>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <p role="status">{made.wrong || (text === SPEC ? "This is an example. Put your own file in its place." : "Done. The Markdown follows as you type.")}</p>
              {made.markdown && <div className="flex flex-wrap gap-2"><button type="button" onClick={save} className={FIELD_BUTTON}><Download className="size-4" /> Save as .md</button><Copied text={made.markdown} /></div>}
            </div>
          </div>
        </div>
        <Section title="What you get" text="Text that reads well on GitHub, in a wiki and in a chat with an assistant."><Points items={NEED.points} /></Section>
        <Questions items={NEED.faq} />
        <Closing title="See the same as a website"><To to={{ place: EXAMPLE, view: "docs" }} className={MAIN_BUTTON}>Open the example <ArrowRight className="size-4" /></To></Closing>
      </main>
      <Footer name="md2api" links={[["/", "Home"], ["/docs", "Documentation"], [REPO, "GitHub"]]} />
    </div>
  );
}
