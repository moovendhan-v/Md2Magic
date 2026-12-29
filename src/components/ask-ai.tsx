import { Check, Clapperboard, Copy, FileText, GalleryHorizontal, Lightbulb, Rows3, Sparkles, Wand2 } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Window } from "@/components/window";
import { fromHtml, fromPost } from "@/lib/post";
import { docIn, promptFor, promptForPost } from "@/lib/prompt";
import { openFilm, toFilm } from "@/lib/video";

const FIELD = "w-full resize-y rounded-xl border bg-muted/40 p-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring";
const AIMS = [["infographic", "Infographic", "One long image", Rows3], ["carousel", "Carousel", "Pages to swipe", GalleryHorizontal], ["video", "Video", "With a voice", Clapperboard]] as const;
type Aim = (typeof AIMS)[number][0];

function CopyRequest({ text, primary }: { text: () => string; primary?: boolean }) {
  const [copied, setCopied] = useState<"" | "yes" | "no">("");
  return (
    <>
      <Button variant={primary ? "default" : "outline"} onClick={() => void navigator.clipboard.writeText(text()).then(() => { setCopied("yes"); setTimeout(() => setCopied(""), 2500); }, () => setCopied("no"))} className={primary ? "bg-field text-white hover:bg-field/85" : ""}>{copied === "yes" ? <Check /> : <Copy />} {copied === "yes" ? "Copied" : "Copy the request"}</Button>
      <p role="status" className="text-sm text-destructive empty:hidden">{copied === "no" ? "Your browser did not allow to copy it." : ""}</p>
    </>
  );
}
function Answer({ onDoc, label }: { onDoc: (md: string) => void; label: string }) {
  const [answer, setAnswer] = useState("");
  return (
    <>
      <textarea rows={4} aria-label="The answer of your AI" placeholder="Paste the answer of your AI here" value={answer} onChange={(e) => setAnswer(e.target.value)} spellCheck={false} className={`${FIELD} mt-3 font-mono`} />
      <Button variant="secondary" disabled={!answer.trim()} onClick={() => onDoc(docIn(answer))} className="mt-2">{label}</Button>
    </>
  );
}

function Post({ onDoc }: { onDoc: (md: string, note?: string) => void }) {
  const [post, setPost] = useState("");
  const [aim, setAim] = useState<Aim>("infographic");
  const [problem, setProblem] = useState("");
  const make = () => {
    const { md, cut } = fromPost(post, aim === "carousel" ? "carousel" : "infographic");
    if (!md) return setProblem("There is no text in it yet.");
    if (aim === "video") openFilm(toFilm(md)); else onDoc(md, cut ? `Your post is long: ${cut} more ${cut === 1 ? "part" : "parts"} had no room. Your own AI can choose better what matters most.` : "");
  };
  const give = (md: string) => { if (aim === "video") openFilm(toFilm(md)); else onDoc(md); };
  return (
    <div className="grid gap-5">
      <div>
        <div className="mb-2 flex items-end justify-between gap-3">
          <label htmlFor="post" className="font-semibold">Paste your blog post</label>
          <label className="cursor-pointer rounded-md text-sm text-muted-foreground underline underline-offset-4 focus-within:ring-2 focus-within:ring-ring hover:text-foreground">Open a file<input type="file" accept=".md,.markdown,.mdx,.txt,.html" className="sr-only" onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) void f.text().then((t) => setPost(/\.html$/i.test(f.name) ? fromHtml(t) : t)); }} /></label>
        </div>
        <textarea
          id="post" autoFocus rows={8} value={post} placeholder="Select everything on your page, copy it, and paste it here. Headings, lists and tables are kept. Markdown works too." className={FIELD}
          onChange={(e) => { setPost(e.target.value); setProblem(""); }}
          onPaste={(e) => {
            const html = e.clipboardData.getData("text/html");
            // From an editor, the plain text is the Markdown already.
            if (!/<(h[1-6]|p|ul|ol|table|article)\b/i.test(html) || /^(#{1,6} |---\n|```)/m.test(e.clipboardData.getData("text/plain"))) return;
            const md = fromHtml(html);
            if (!md) return;
            e.preventDefault();
            const { selectionStart: a, selectionEnd: b } = e.currentTarget;
            setPost(post.slice(0, a) + md + post.slice(b));
            setProblem("");
          }}
        />
        {problem && <p role="alert" className="mt-1 text-sm text-destructive">{problem}</p>}
      </div>
      <fieldset>
        <legend className="mb-2 font-semibold">What should it become?</legend>
        <div className="grid gap-2 sm:grid-cols-3">{AIMS.map(([id, name, about, Icon]) => (
          <label key={id} className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3 focus-within:ring-2 focus-within:ring-ring ${aim === id ? "border-brand bg-brand/10" : "hover:bg-muted"}`}>
            <input type="radio" name="aim" value={id} checked={aim === id} onChange={() => setAim(id)} className="sr-only" />
            <Icon className="size-5 shrink-0" /><span><span className="block text-sm font-semibold">{name}</span><span className="block text-xs text-muted-foreground">{about}</span></span>
          </label>
        ))}</div>
      </fieldset>
      <div className="grid gap-4 sm:grid-cols-2">
        <section aria-label="Without an AI" className="rounded-xl border p-4">
          <h3 className="font-semibold">Right now, without an AI</h3>
          <p className="mt-1 mb-3 text-sm text-muted-foreground">Takes the main sentences, lists, tables and numbers of your post. Nothing leaves your browser.</p>
          <Button disabled={!post.trim()} onClick={make} className="bg-field text-white hover:bg-field/85"><Wand2 /> {aim === "video" ? "Open it in md2video" : `Make the ${aim}`}</Button>
        </section>
        <section aria-label="With your AI" className="rounded-xl border p-4">
          <h3 className="flex items-center gap-2 font-semibold"><Sparkles className="size-4" /> Better, with your own AI</h3>
          <p className="mt-1 mb-3 text-sm text-muted-foreground">It understands the post, writes shorter and draws diagrams. Give the request to ChatGPT or Claude.</p>
          <CopyRequest text={() => promptForPost(post, aim === "carousel" ? "carousel" : "infographic")} />
          <Answer onDoc={give} label={aim === "video" ? "Open it in md2video" : "Show it"} />
        </section>
      </div>
    </div>
  );
}
function Idea({ onDoc }: { onDoc: (md: string) => void }) {
  const [topic, setTopic] = useState("");
  return (
    <ol className="grid gap-6">
      <li>
        <label htmlFor="topic" className="mb-2 block font-semibold">1. What are your images about?</label>
        <textarea id="topic" autoFocus rows={4} value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="Five things we learned from moving our shop to a new database. A LinkedIn carousel and a story, for developers." className={FIELD} />
      </li>
      <li>
        <p className="mb-2 font-semibold">2. Give this to ChatGPT, Claude or any other AI</p>
        <CopyRequest primary text={() => promptFor(topic)} />
        <p className="mt-2 text-sm text-muted-foreground">It has your topic and all the rules of the file. You use your own AI, and nothing is sent from here.</p>
      </li>
      <li><p className="font-semibold">3. Paste the answer</p><Answer onDoc={onDoc} label="Show the images" /></li>
    </ol>
  );
}

export function AskAi({ onDoc, onClose }: { onDoc: (md: string, note?: string) => void; onClose: () => void }) {
  const [tab, setTab] = useState<"post" | "idea">("post");
  return (
    <Window title="Create images" onClose={onClose}>
      <div role="group" aria-label="Begin with" className="mb-5 flex w-fit gap-1 rounded-lg bg-muted p-1">
        {([["post", "A blog post", FileText], ["idea", "An idea", Lightbulb]] as const).map(([id, name, Icon]) => <button key={id} type="button" aria-pressed={tab === id} onClick={() => setTab(id)} className={`flex h-8 items-center gap-2 rounded-md px-3 text-sm font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring ${tab === id ? "bg-background shadow-sm" : "text-muted-foreground hover:text-foreground"}`}><Icon className="size-4" /> {name}</button>)}
      </div>
      {tab === "post" ? <Post onDoc={onDoc} /> : <Idea onDoc={onDoc} />}
    </Window>
  );
}
