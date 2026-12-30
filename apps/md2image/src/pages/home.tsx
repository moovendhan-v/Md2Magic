import { ArrowRight, Images, Megaphone, Play, Quote, SquareCode } from "lucide-react";
import { useDeferredValue, useEffect, useMemo, useState } from "react";
import { Closing, Editor, Field, Footer, Hero, MAIN_BUTTON, Nav, type Pain, Pains, Paper, Points, Questions, Section, SIDE_BUTTON, Stage, type Tab, useDarkPage, useNear, type Way, YourAi } from "@/components/front";
import { DemoFilm } from "@/components/demo-film";
import { Tour } from "@md2magic/ui/page-tour";
import { Preview, Still, useReady } from "@/components/still";
import { LAYOUTS } from "@/layouts";
import { check } from "@/lib/check";
import { lookOf, readDoc } from "@/lib/doc";
import type { Ready } from "@/lib/compose";
import { useSmooth } from "@md2magic/core/smooth";
import { STOPS } from "@/lib/tour-stops";
import { type Size, SIZES, sizeOf } from "@/lib/sizes";

const REPO = "https://github.com/moovendhan-v/Md2Magic/tree/main/apps/md2image";
const DEMOS: (Tab & { text: string })[] = [
  { id: "launch", name: "Launch", icon: Megaphone, text: `---
sizes: linkedin, story, youtube
background: glow
handle: "@yourname"
---

# Version 2 is **here**

@label Open source

Write it once, and post it everywhere

@button Try it now
` },
  { id: "code", name: "Code tip", icon: SquareCode, text: `---
sizes: linkedin, story, youtube
accent: "#2563eb"
background: grid
handle: "@yourname"
---

## Wait for all of them at **once**

\`\`\`ts load.ts
const [user, orders] =
  await Promise.all([
    getUser(id),
    getOrders(id),
  ]);
\`\`\`
` },
  { id: "thumbnail", name: "Thumbnail", icon: Play, text: `---
sizes: youtube, story, linkedin
accent: "#facc15"
font: narrow
---

# I deleted **half** of our code

@use side

![](/samples/hills.svg)
` },
  { id: "quote", name: "Quote", icon: Quote, text: `---
sizes: linkedin, story, youtube
theme: light
accent: "#ea580c"
background: paper
font: serif
handle: "@yourname"
---

> The best documentation is the one that somebody reads.
> — A colleague, on a Monday
` },
];
/** The highest one on the left, and the others beside it. */
function Shots({ ready, sizes }: { ready: Ready; sizes: Size[] }) {
  const [high, ...rest] = [...sizes].sort((a, b) => a.w / a.h - b.w / b.h);
  const one = (z: Size, className: string) => <figure key={z.id} className={className}><div className="overflow-hidden rounded-lg shadow-[0_18px_50px_-18px_rgb(0_0_0/.55)]"><Still ready={ready} size={z} /></div><figcaption className="mt-2 text-sm font-medium">{z.name}</figcaption></figure>;
  if (!rest.length) return one(high, high.w > high.h * 0.9 ? "w-full max-w-md" : "w-60");
  return (
    <div className={`grid w-full max-w-xl items-center gap-5 ${high.w < high.h * 0.9 ? "grid-cols-[minmax(0,5fr)_minmax(0,7fr)]" : "grid-cols-2"}`}>
      {one(high, "")}
      <div className="grid gap-4">{rest.map((z) => one(z, z.w < z.h * 1.2 ? "w-2/3" : "w-full"))}</div>
    </div>
  );
}
function Demo() {
  const [active, setActive] = useState(0);
  const [auto, setAuto] = useState(true);
  const [texts, setTexts] = useState(DEMOS.map((d) => d.text));
  const text = texts[active];
  const calm = useDeferredValue(text);
  const doc = useMemo(() => readDoc(calm), [calm]);
  const { ready } = useReady(doc);
  const wrong = useMemo(() => check(calm, LAYOUTS).find((n) => n.level === "error"), [calm]);
  const first = doc.sheets[0];
  return (
    <Stage tabs={DEMOS} active={active} onTab={setActive} auto={auto} onAuto={setAuto}>
      <div className="grid gap-5 lg:h-[34rem] lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <Editor file="post.md" start={DEMOS[active].text} text={text} onText={(t) => { setAuto(false); setTexts(texts.map((x, i) => (i === active ? t : x))); }} problem={wrong && { line: wrong.line, message: wrong.text }} />
        <div className="grid min-h-0 content-center justify-items-center max-lg:min-h-[26rem]">{first && <Shots ready={ready} sizes={lookOf(doc, first).sizes.slice(0, 3)} />}</div>
      </div>
    </Stage>
  );
}

const PAINS: Pain[] = [
  { pain: "Make it again for Instagram. And for the story. And the thumbnail", fix: "Name the sizes, and they are there", detail: "Each one gets its own layout. Letters become as large as they can, and a story keeps free what the app covers.", picture: <pre className="overflow-hidden rounded-lg bg-zinc-950 p-4 font-mono text-[13px] leading-6 whitespace-pre-wrap"><span className="text-red-400">- sizes: linkedin</span>{"\n"}<span className="text-emerald-400">+ sizes: linkedin, story, youtube</span></pre> },
  { pain: "There is a typing mistake on page 4", fix: "Change the word, and download again", detail: "The text of the image is inside of the PNG. Open the picture in the app, and go on where you were.", picture: <Paper><p className="font-medium">my-post-4-carousel.png</p><p className="mt-3 border-t border-zinc-200 pt-3 font-mono text-[13px] text-zinc-600">## Who will read this in a year?</p></Paper> },
  { pain: "A screenshot of code that nobody can read", fix: "Code, diagrams and charts are drawn", detail: "Paste code, a table or a diagram as text. It is sharp in every size, in your colours.", picture: <ul className="grid gap-2 text-sm">{[["Code block", "a window with colours"], ["Table", "bars or a line"], ["md2arch block", "a diagram"]].map(([a, b]) => <li key={a} className="flex justify-between gap-3 rounded-lg bg-zinc-900 px-4 py-3"><span>{a}</span><span className="text-zinc-400">{b}</span></li>)}</ul> },
  { pain: "Your AI writes a post, and you still need a picture", fix: "Let it write the picture too", detail: "Copy one request with your topic and all the rules into ChatGPT, Claude or any other AI, and paste the answer.", picture: <Paper><p className="text-zinc-600">You</p><p className="mt-1 font-medium">Five things we learned from our last outage. A carousel.</p><p className="mt-3 border-t border-zinc-200 pt-3 font-mono text-[13px]"># We were down for 31 minutes</p></Paper> },
];
const WAYS: Way[] = [
  { name: "MCP", about: "Your AI reads the guide, writes the file, checks it and makes the images. In Claude Code:", code: "claude mcp add md2image -- npx -y @cybertechmind/md2magic-image@latest mcp" },
  { name: "Terminal", about: "Open a file and follow every change to it. Always with the newest version:", code: "npx @cybertechmind/md2magic-image@latest post.md" },
  { name: "Images", about: "Make all images without a window, also in a script. It needs Chrome or Edge:", code: "npx @cybertechmind/md2magic-image@latest make post.md" },
];
const FEATURES: [string, string][] = [
  ["Diagrams from md2arch", "Cloud architecture, workflows, sequences and databases. They turn to fit a tall image."],
  ["Slides from md2slides", "Choose from the library, or take one from your own deck."],
  ["Type / to choose", "The editor suggests what you can write, with a picture of each."],
  ["Carousels as a PDF", "Upload it to LinkedIn as a document, and people swipe through it."],
  ["The text of the post", "It stays in the same file, and the app counts its letters."],
  ["Your name and colour", "Your logo, handle, colour and letters are on every image."],
];
const FAQ: [string, string][] = [
  ["Is it free?", "Yes. md2image is open source under the MIT licence, and there is nothing to buy."],
  ["Where do my text and pictures go?", "To no server of ours. They stay in your browser, or in your files if you use the command. If you give your text to an AI, that is between you and that AI."],
  ["Can it post for me?", "No. That would need your accounts. You download the images, or copy one and paste it into your post."],
  ["Is there a watermark?", "No. Your name is on an image if you write it into the file, and nothing else."],
  ["Will my old images change?", "No. The file says which version it was written for, and a layout keeps its look."],
  ["Can I use my own fonts?", "Not yet. There are five kinds of headings: bold, narrow, clean, serif and mono."],
];

const EVERY = readDoc("---\nbackground: glow\nhandle: \"@yourname\"\n---\n# One file,<br>**every** size\n\nWrite it once, and post it everywhere");
function Sizes() {
  const [ref, near] = useNear<HTMLUListElement>();
  const { ready } = useReady(EVERY);
  const shown = ["linkedin", "story", "youtube", "carousel", "link", "pinterest", "banner"].map((id) => sizeOf(id)!);
  return (
    <ul ref={ref} className="flex flex-wrap items-end justify-center gap-5">
      {shown.map((z) => <li key={z.id} className="max-w-full" style={{ width: Math.round(Math.sqrt((z.w / z.h) * 56_000)) }}><div className="overflow-hidden rounded-lg bg-zinc-950" style={{ aspectRatio: z.w / z.h }}>{near && <Still ready={ready} size={z} />}</div><p className="mt-2 text-sm font-medium">{z.name}</p></li>)}
    </ul>
  );
}
const BLOG = [
  "Why we moved our build to one machine",
  "For two years our build ran on eleven small machines. Every job had to download the same files again, and a small change took 31 minutes until it was green.",
  "We measured it for a month, and 42% of the time was spent on copying files. People stopped waiting for it. They merged first and looked later.",
  "So we moved everything to one large machine. All jobs share a disk now, and each test has its own database …",
];
const LONG = readDoc(`---
sizes: infographic
theme: light
accent: "#2563eb"
handle: example.com/blog
---

# Why we moved our build to **one** machine

## What was wrong

- :copy: Copies: Every job downloads the same files
- :clock: Waiting: 31 minutes for one line
- :eye-off: Nobody looked: Merged first, read later

---

**42%** of the time was spent on copying files

## Minutes for one build

| Step | Minutes |
| --- | --- |
| Before | 31 |
| With a shared disk | 12 |
| With parallel tests | 4 |

## What we changed

1. One machine: All jobs share a disk
2. Tests beside each other: Each has its own database
3. No second try: A test that fails sometimes is a bug
`);
function Blog() {
  const [ref, near] = useNear<HTMLDivElement>();
  const { ready } = useReady(LONG);
  return (
    <div ref={ref} className="grid items-start gap-8 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)]">
      <div className="lg:sticky lg:top-24">
        <Paper><p className="text-sm text-zinc-500">Your blog post</p><p className="mt-2 text-lg font-semibold">{BLOG[0]}</p>{BLOG.slice(1).map((t) => <p key={t} className="mt-3 text-[15px] leading-7 text-zinc-700">{t}</p>)}</Paper>
        <ul className="mt-6 grid gap-3">{[["Infographic", "One long image with all of it"], ["Carousel", "A page for each point, for LinkedIn and Instagram"], ["Video", "md2video reads it aloud and moves the pictures"]].map(([a, b]) => <li key={a} className="border-t border-zinc-800 pt-3"><span className="font-semibold">{a}</span><span className="block text-zinc-400">{b}</span></li>)}</ul>
        <a href="/app#post" className={`${MAIN_BUTTON} mt-8`}>Paste a blog post <ArrowRight className="size-4" /></a>
      </div>
      <div className="mx-auto w-full max-w-sm overflow-hidden rounded-xl bg-white shadow-[0_18px_60px_-18px_rgb(0_0_0/.7)] aspect-[384/1459]">{near && <Still ready={ready} size={LONG.settings.sizes[0]} />}</div>
    </div>
  );
}
const SHOWN = ["punch", "cards", "number", "versus", "bars", "terminal", "timeline", "post", "picture", "steps", "compare", "chat"];
function Layouts() {
  const [ref, near] = useNear<HTMLUListElement>();
  return (
    <ul ref={ref} className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
      {SHOWN.map((id) => <li key={id} className="overflow-hidden rounded-xl border border-zinc-800"><div className="aspect-square bg-zinc-900">{near && <Preview example={LAYOUTS.find((l) => l.id === id)!.example} use={id} settings={EVERY.settings} />}</div><p className="px-4 py-3 text-sm font-medium">{id}</p></li>)}
    </ul>
  );
}

export function Home() {
  useDarkPage();
  useSmooth();
  useEffect(() => { document.title = "md2image · One Markdown file becomes every image"; }, []);
  return (
    <div className="min-h-dvh bg-zinc-950 text-base text-zinc-50 selection:bg-fuchsia-300 selection:text-zinc-950">
      <Nav name="md2image" github={REPO} links={[["#blog", "Blog posts"], ["#why", "Why"], ["#sizes", "Sizes"], ["#ai", "Your AI"], ["#layouts", "Layouts"], [`${REPO}/blob/main/docs/guide.md`, "Guide"]]}><a href="/app" className="flex h-10 items-center rounded-lg border border-zinc-800 px-4 whitespace-nowrap text-sm font-medium outline-none hover:bg-zinc-900 focus-visible:ring-3 focus-visible:ring-zinc-50">Open app</a></Nav>
      <main>
        <Hero title="Write Markdown. Get every image." text="Posts, carousels, infographics and thumbnails. Write what is in it, or let your AI write it. Your browser draws it in every size.">
          <div className="flex flex-wrap gap-2"><a href="/app" className={MAIN_BUTTON}><Images className="size-5" /> Make an image</a><a href="#demo" className={SIDE_BUTTON}>Change this one</a></div>
        </Hero>
        <Demo />
        <Section id="film" title="See it in 30 seconds" text="A real blog post, and the app as it is. With sound, if you like."><DemoFilm /></Section>
        <Section id="blog" title="Few people read to the end. A picture is understood at once." text="Paste your blog post. Its main points become an infographic, a carousel or a video."><Blog /></Section>
        <Pains title="The post took ten minutes. The picture took the afternoon." items={PAINS} />
        <Field id="sizes" title={`${SIZES.length} sizes, and your own`} text="The same words, set again for each place. Nothing is cut, and nothing is stretched."><Sizes /></Field>
        <Section id="ai" title="Your AI can do the whole post" text="It knows every layout by what it is good for. You say what it is about."><YourAi ask="Make a LinkedIn carousel about how we made our build faster." answer={<><p>It is ready: 6 images and the text of the post. It begins with the time before and after.</p><p className="mt-3">The check found a list that was too long to read on a phone. I made two images of it.</p><p className="mt-5 border-t border-zinc-800 pt-4 text-sm text-zinc-400">Used: image_guide, find_layout, check_images, make_images</p></>} ways={WAYS} /></Section>
        <Section id="layouts" title={`${LAYOUTS.length} ways to show it`} text="You don't have to choose one. A list becomes cards, a table becomes a chart, and code gets a window."><Layouts /></Section>
        <Section id="features" title="Everything a post needs" text="And nothing to install. The command is there for those who like the terminal."><Points items={FEATURES} /></Section>
        <Questions items={FAQ} />
        <Closing title="What do you want to post?"><a href="/app" className={MAIN_BUTTON}>Make an image <ArrowRight className="size-4" /></a></Closing>
      </main>
      <Tour here="md2image" stops={STOPS}><a href="/app" className={MAIN_BUTTON}>Make an image <ArrowRight className="size-4" /></a></Tour>
      <Footer name="md2image" links={[["/app", "App"], [`${REPO}/blob/main/docs/guide.md`, "Guide"], ["/llms.txt", "For AI"], [`${REPO}/blob/main/CONTRIBUTING.md`, "Add a layout"], [REPO, "GitHub"]]} />
    </div>
  );
}
