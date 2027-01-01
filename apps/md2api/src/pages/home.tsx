import { ArrowRight, Pencil } from "lucide-react";
import { type DragEvent, useEffect, useState } from "react";
import { To } from "@/components/bits";
import { Closing, Field, Footer, Hero, InVsCode, MAIN_BUTTON, Nav, type Pain, Pains, Paper, Points, Questions, Section, useDarkPage, type Way, YourAi } from "@/components/front";
import { OpenFile, openFile, OpenLink } from "@/components/open";
import { YourRepo } from "@/components/your-repo";
import { Button } from "@md2magic/ui/button";
import { type Address, EXAMPLE, go } from "@/lib/address";
import { kindOfText } from "@/lib/source";
import { draft, keepDraft } from "@/lib/use-api";
import { Tour } from "@md2magic/ui/page-tour";
import { STOPS } from "@/lib/tour-stops";
import { Demo } from "@/pages/home-demo";

const START = `openapi: 3.1.0
info:
  title: My API
  version: 1.0.0
  description: What this API is for, and who should use it.
servers:
  - url: https://api.example.com
paths:
  /users/{id}:
    get:
      summary: See one user
      description: When does somebody need this? Write it here.
      parameters:
        - name: id
          in: path
          required: true
          schema: { type: integer }
      responses:
        "200":
          description: The user.
          content:
            application/json:
              schema: { $ref: "#/components/schemas/User" }
components:
  schemas:
    User:
      type: object
      required: [id, email]
      properties:
        id: { type: integer, examples: [7] }
        email: { type: string, format: email, examples: [ada@example.com] }
`;
const REPO = "https://github.com/moovendhan-v/Md2Magic/tree/main/apps/md2api";
const VSCODE = "https://marketplace.visualstudio.com/items?itemName=moovendhan-the-cybertechmind.md2api";
const PACKAGE = "md2api";
const SAMPLE: Address = { place: EXAMPLE, view: "docs" };

const PAINS: Pain[] = [
  { pain: "The docs show a field that is not there", fix: "The answer is compared with the file", detail: "Try an endpoint from the page. You see at once which field is missing, and which one has another type.", picture: <Paper><p className="font-mono text-[13px]"><span className="font-semibold text-green-700">201</span> <span className="text-zinc-500">in 84 ms</span></p><p className="mt-3 border-t border-zinc-200 pt-3 text-base font-medium">label_url is missing</p><p className="mt-1 text-zinc-600">The file says that it is always there.</p></Paper> },
  { pain: "The backend is not ready", fix: "A server from your examples", detail: "One command answers with the examples of the file. It refuses a request that does not fit, and says why.", picture: <pre className="overflow-hidden rounded-lg bg-zinc-900 p-4 font-mono text-[13px] leading-6 whitespace-pre-wrap">{"md2api mock openapi.yaml\n"}<span className="text-cyan-300">http://localhost:4010</span>{"\n\nPOST /parcels  "}<span className="text-emerald-400">201</span>{"\nPOST /parcels  "}<span className="text-red-400">400 city is needed</span></pre> },
  { pain: "Your key went to somebody else's server", fix: "Your key stays in the tab", detail: "Requests go from your browser straight to the API. A key only goes to the server you typed it for, and is gone when you close the tab.", picture: <Paper><p className="text-zinc-500">Key for api.example.com</p><p className="mt-1.5 rounded border border-zinc-300 px-3 py-2 font-mono">••••••••••••</p><p className="mt-3 text-zinc-600">Kept until you close this tab.</p></Paper> },
  { pain: "A release broke every app", fix: "The pull request says no", detail: "What can break a program comes first: a field that is gone, a value that is needed now, a narrower limit.", picture: <ul className="grid gap-2 text-sm">{["GET /price is gone", "city is needed now", "weight_g: at most 30,000, and no more 50,000"].map((t) => <li key={t} className="rounded-lg bg-zinc-950 px-4 py-3">{t}</li>)}</ul> },
];
const WAYS: Way[] = [
  { name: "MCP", about: "A server on your computer that reads the file. It gives endpoints, models, code and plans, and never calls your API. In Claude Code:", code: `claude mcp add md2api -- npx -y ${PACKAGE} mcp` },
  { name: "UTCP", about: "The same tools for agents that call them directly. This adds them to your project:", code: `npx -y ${PACKAGE} utcp init` },
  { name: "Terminal", about: "The plan for your app, since the last version that was different:", code: `npx -y ${PACKAGE} plan` },
];
const STEPS: [string, string][] = [["Stop using", "What is gone, and fails now."], ["Update", "What changed, and first what can break your app."], ["Add", "What is new, only where your app needs it."]];
const FEATURES: [string, string][] = [
  ["All of OpenAPI", "Swagger 2.0 and OpenAPI 3.0, 3.1 and 3.2, in YAML or JSON, in one file or in many."],
  ["Nine languages", "cURL, JavaScript, Python, Go, Java, PHP, C#, Ruby and plain HTTP."],
  ["Every kind of field", "“One of” with its choices, forms, files, streams, webhooks and callbacks."],
  ["Every kind of login", "Keys, tokens, name and password, OAuth 2 and OpenID Connect."],
  ["Copy for AI", "Each page as clean Markdown, to paste into any chat."],
  ["Any framework", "Most of them already make the file, at an address such as /openapi.json."],
];
const FAQ: [string, string][] = [
  ["Is it free?", "Yes. md2api is open source under the MIT licence, and there is nothing to buy."],
  ["Where does my file go?", "Nowhere. It is read in your browser. A file on GitHub is read from there, and there is no server of ours that keeps anything."],
  ["Why does the browser get no answer when I try it?", "Your API may not allow other websites to call it, which is called CORS. The documentation shows the header that it needs. In VS Code there is no such limit."],
  ["My file is not on GitHub. Can I still see what is new?", "Yes. Choose the older file yourself. It stays in your browser."],
  ["Can I use it for an API of somebody else?", "Yes. Paste the address of its OpenAPI file. The command can also keep the version that your app was written for."],
];

export function Home({ wrong }: { wrong?: boolean }) {
  const [over, setOver] = useState(false);
  const [error, setError] = useState<string>();
  const old = draft();
  useDarkPage();
  useEffect(() => {
    document.title = "md2api: API docs from OpenAPI and Swagger files";
    // Text that is pasted anywhere on the page, but not into the field.
    const paste = (e: ClipboardEvent) => {
      const text = e.clipboardData?.getData("text") ?? "";
      if (/^(INPUT|TEXTAREA)$/.test((e.target as HTMLElement).tagName) || !/\n/.test(text.trim())) return;
      const kind = kindOfText(text);
      if (keepDraft({ name: `openapi.${kind}`, kind, text })) go({ place: { from: "draft" }, view: "docs" });
    };
    addEventListener("paste", paste);
    return () => removeEventListener("paste", paste);
  }, []);
  const drop = (e: DragEvent) => { e.preventDefault(); setOver(false); const f = e.dataTransfer.files[0]; if (f) void openFile(f).then(setError); };
  const write = () => { keepDraft({ name: "openapi.yaml", kind: "yaml", text: START }); go({ place: { from: "draft" }, view: "edit" }); };
  return (
    <div className={`min-h-dvh bg-zinc-950 text-base text-zinc-50 selection:bg-cyan-300 selection:text-zinc-950 ${over ? "outline-4 -outline-offset-8 outline-api outline-dashed" : ""}`} onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={(e) => { if (!e.relatedTarget) setOver(false); }} onDrop={drop}>
      <Nav name="md2api" github={REPO} links={[["#new", "What is new"], ["#ai", "Your AI"], ["#vscode", "VS Code"], ["/docs", "Documentation"], ["/about", "About"]]}><To to={SAMPLE} className="flex h-10 items-center rounded-lg border border-zinc-800 px-4 text-sm font-medium outline-none hover:bg-zinc-900 focus-visible:ring-3 focus-visible:ring-zinc-50">Example</To></Nav>
      <main>
        <Hero title="API docs from the file you have" text="Open your OpenAPI or Swagger file. You get a page for each endpoint, a way to try it, and what every commit changed.">
          <div className="space-y-3">
            {wrong && <p role="alert" className="text-sm text-destructive">This address is not one of a .yaml, .json or .md file.</p>}
            <YourRepo className="w-full">Open a file of your repository</YourRepo>
            <OpenLink />
            <div className="flex flex-wrap items-center gap-2"><OpenFile /><Button variant="outline" className="h-11 px-4" onClick={write}><Pencil /> Write a new one</Button>{old && <Button variant="ghost" className="h-11 max-w-full px-4" onClick={() => go({ place: { from: "draft" }, view: "docs" })}><span className="truncate">Go on with {old.name.split("/").at(-1)}</span></Button>}</div>
            {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          </div>
        </Hero>
        <Demo />
        <Pains title="Docs that are wrong cost more than none" items={PAINS} />
        <Field id="new" title="Only what is new since your app" text="Your app was written for an older version. Choose which one, and copy a plan for the AI that works in your code.">
          <ol className="grid gap-x-10 gap-y-8 md:grid-cols-3">{STEPS.map(([name, text], i) => <li key={name} className="border-t border-white/40 pt-5"><span className="font-display text-5xl font-extrabold">{i + 1}</span><h3 className="mt-3 text-xl font-semibold">{name}</h3><p className="mt-1.5 text-lg leading-relaxed">{text}</p></li>)}</ol>
          <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3"><To to={{ ...SAMPLE, since: "" }} className={MAIN_BUTTON}>See it for the example <ArrowRight className="size-4" /></To><p>The plan names every endpoint, with what was and what is.</p></div>
        </Field>
        <Section id="ai" title="Your AI asks the file" text="It gets the real fields and limits, so it does not have to guess what an endpoint takes."><YourAi ask="What is new in the API? Update our code." answer={<><p>One endpoint is gone, one changed, and one is new.</p><ul className="mt-3 space-y-2"><li><code className="font-mono text-sm text-cyan-300">GET /price</code> is gone. We called it in one place, and I took it out.</li><li><code className="font-mono text-sm text-cyan-300">POST /parcels</code> needs <code className="font-mono text-sm text-cyan-300">city</code> now. I added it to the form.</li><li><code className="font-mono text-sm text-cyan-300">GET /parcels/{"{id}"}</code> is new. We could use it on the tracking page. Shall I?</li></ul><p className="mt-5 border-t border-zinc-800 pt-4 text-sm text-zinc-400">Looked at: integration_plan</p></>} ways={WAYS} /></Section>
        <Section id="features" title="One file, and all of this" text="No account and nothing to install. The file stays where it is."><Points items={FEATURES} /></Section>
        <Section id="vscode" title="Beside the file you write" text="The extension shows the same pages in VS Code, with the versions of your local Git."><InVsCode url={VSCODE} alt="An endpoint in VS Code, beside its OpenAPI file" points={["Follows while you type", "Try it without CORS", "Nothing is uploaded"]} /></Section>
        <Questions items={FAQ} />
        <Closing title="Start with the file you have"><To to={SAMPLE} className={MAIN_BUTTON}>See the example <ArrowRight className="size-4" /></To></Closing>
      </main>
      <Tour here="md2api" stops={STOPS}><To to={SAMPLE} className={MAIN_BUTTON}>See the example <ArrowRight className="size-4" /></To></Tour>
      <Footer name="md2api" links={[["https://youtu.be/2PVrCLR6hVQ", "Watch the film"], ["/docs", "Documentation"], ["/openapi-to-markdown", "OpenAPI to Markdown"], ["/llms.txt", "For AI"], [VSCODE, "VS Code"], [REPO, "GitHub"]]} />
    </div>
  );
}
