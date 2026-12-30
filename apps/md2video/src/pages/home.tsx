import { ArrowRight, ChartColumn, Clapperboard, GitBranch, History, Network } from "lucide-react";
import { useDeferredValue, useEffect, useMemo, useState } from "react";
import { ANIMATIONS } from "@/animations";
import { Tour } from "@md2magic/ui/page-tour";
import { Closing, Editor, Field, Footer, Hero, MAIN_BUTTON, Nav, type Pain, Pains, Paper, Points, Questions, Section, SIDE_BUTTON, Stage, type Tab, useDarkPage, useNear, type Way, YourAi } from "@/components/front";
import { Live } from "@/components/live";
import { Still, useReady } from "@/components/still";
import { check } from "@/lib/check";
import { readFilm } from "@/lib/film";
import { useSmooth } from "@md2magic/core/smooth";
import { STOPS } from "@/lib/tour-stops";
import { setSetting } from "@/lib/setting";

const REPO = "https://github.com/moovendhan-v/Md2Magic/tree/main/apps/md2video";
const FRONT = "---\ncredit: false\ntheme: dark\n---\n";

const DEMOS: (Tab & { text: string })[] = [
  { id: "cloud", name: "Architecture", icon: Network, text: `## From the button to the parcel

\`\`\`md2arch
diagram architecture
direction right

user "Customer" [icon: users]
group aws "AWS Cloud" [color: #f59e0b] {
  api "API Gateway" [icon: aws-api-gateway]
  shop "Orders" [icon: aws-lambda]
  db "Order table" [icon: aws-dynamodb]
  queue "Queue" [icon: aws-sqs]
}

1. user -> api : Buys
2. api -> shop
3. shop -> db : Save first
4. shop --> queue : Then tell
\`\`\`

@say This is our shop.
@step 1: An order comes in.
@step 3: It is saved first.
@step 4: Then the others hear about it.
` },
  { id: "flow", name: "Workflow", icon: GitBranch, text: `## Can we release it?

\`\`\`md2arch
diagram flowchart
direction right

change "Change" [icon: git, shape: pill]
ok "Checks pass?" [shape: diamond]
live "Release" [icon: cloud]
fix "Fix it" [icon: edit]

1. change -> ok
2. ok -> live : yes
3. ok --> fix : no
\`\`\`

@say Every change goes this way.
@step 1: The checks run by themselves.
@step 2: If they pass, it goes to everybody.
@step 3: If not, you know at once.
` },
  { id: "numbers", name: "Numbers", icon: ChartColumn, text: `## Time to open a page

| Where from | Time |
| --- | --- |
| Our server | 480 ms |
| A CDN | 90 ms |
| Your own browser | 4 ms |

@say From our server, it takes a while.
@say A CDN is much closer.
@say And your own browser is the closest.
` },
  { id: "story", name: "Timeline", icon: History, text: `## How the outage went

- 14:02: The first customers can't pay
- 14:05: An alarm wakes the person on call
- 14:20: The last release is the reason
- 14:33: Everybody can pay again

@say At two past two, the first payments fail.
@say Three minutes later, there is an alarm.
@say The last release was the reason.
@say And at 14:33, all is well again.
` },
];

function Demo() {
  const [active, setActive] = useState(0);
  const [auto, setAuto] = useState(true);
  const [texts, setTexts] = useState(DEMOS.map((d) => d.text));
  const text = texts[active];
  const calm = useDeferredValue(text);
  const film = useMemo(() => readFilm(FRONT + calm), [calm]);
  const wrong = useMemo(() => check(FRONT + calm, ANIMATIONS).find((n) => n.level === "error"), [calm]);
  return (
    <Stage tabs={DEMOS} active={active} onTab={setActive} auto={auto} onAuto={setAuto}>
      <div className="grid gap-4 lg:h-[34rem] lg:grid-cols-[minmax(0,5fr)_minmax(0,8fr)]">
        <Editor file="film.md" start={DEMOS[active].text} text={text} onText={(t) => { setAuto(false); setTexts((all) => all.map((x, i) => (i === active ? t : x))); }} problem={wrong && { line: Math.max(1, wrong.line - FRONT.split("\n").length + 1), message: wrong.text }} />
        <div className="flex min-w-0 flex-col justify-center gap-3">
          <Live key={active} film={film} label={`The film that this text becomes: ${film.title}`} />
          <p className="text-sm">Your browser draws this now, from the text beside it. Change a line and look.</p>
        </div>
      </div>
    </Stage>
  );
}

const PAINS: Pain[] = [
  { pain: "The video is out of date after a week", fix: "Change a line, and make it again", detail: "The film is a text file beside your code. A new version takes minutes and not another day of recording.", picture: <pre className="overflow-hidden rounded-lg bg-zinc-950 p-4 font-mono text-[13px] leading-6 whitespace-pre-wrap"><span className="text-red-400">- @say We keep a backup for a week.</span>{"\n"}<span className="text-emerald-400">+ @say We keep a backup for a month.</span></pre> },
  { pain: "Nobody reads ten pages of architecture", fix: "They watch one minute", detail: "The diagram builds itself, and the camera goes to what the voice explains. So everybody looks at the same place.", picture: <Paper><p className="text-lg leading-snug font-medium">“Only then, a message goes into the queue.”</p><p className="mt-3 border-t border-zinc-200 pt-3 text-zinc-600">The camera is at the queue.</p></Paper> },
  { pain: "Video tools want an upload, an account and a card", fix: "It all happens on your computer", detail: "Your browser makes the pictures, the voice and the MP4. There is no server that gets your text.", picture: <ul className="grid gap-2 text-sm">{[["Pictures", "your browser"], ["Voice", "your browser"], ["MP4", "your browser"]].map(([a, b]) => <li key={a} className="flex justify-between gap-3 rounded-lg bg-zinc-900 px-4 py-3"><span>{a}</span><span className="text-zinc-400">{b}</span></li>)}</ul> },
  { pain: "Your AI only answers with text", fix: "Now that text is a film", detail: "Copy one request with your topic and all the rules into ChatGPT, Claude or any other AI, and paste the answer.", picture: <Paper><p className="text-zinc-600">You</p><p className="mt-1 font-medium">Explain our sign-in to new colleagues, in a minute.</p><p className="mt-3 border-t border-zinc-200 pt-3 font-mono text-[13px]"># How a sign-in works</p></Paper> },
];
const WAYS: Way[] = [
  { name: "MCP", about: "Your AI reads the guide, writes the file, checks it and makes the MP4. In Claude Code:", code: "claude mcp add md2video -- npx -y @cybertechmind/md2magic-video@latest mcp" },
  { name: "Terminal", about: "Open a film and follow every change to the file. Always with the newest version:", code: "npx @cybertechmind/md2magic-video@latest film.md" },
  { name: "Video", about: "Make the MP4 without a window, also in a script. It needs Chrome or Edge:", code: "npx @cybertechmind/md2magic-video@latest make film.md" },
];
const FEATURES: [string, string][] = [
  ["Diagrams from md2arch", "Cloud architecture, workflows, sequences and databases, in ten styles."],
  ["Slides from md2slides", "Any slide becomes a scene, and its parts come one after the other."],
  ["Four voices", "They speak English and run in your browser. The first time loads about 90 MB."],
  ["Subtitles and music", "Words light up as they are said. The music gets quiet when someone speaks."],
  ["Wide, square and tall", "The same file for a talk, a post and a phone. Light or dark, in your colour."],
  ["Yours to extend", "An animation is one folder. Add yours with a pull request."],
];
const FAQ: [string, string][] = [
  ["Is it free?", "Yes. md2video is open source under the MIT licence, and there is nothing to buy."],
  ["Where does my text go?", "To no server of ours. It stays in your browser, or in your file if you use the command. If you give it to an AI, that is between you and that AI."],
  ["Which browser do I need?", "Chrome and Edge do all of it. Safari from version 26 and Firefox from 130 should make videos too. Others only play the film."],
  ["Will my old film change?", "No. The file says which version it was written for, and an animation keeps its look. A test compares pictures of each one."],
  ["I only have the MP4. Can I still change it?", "Yes. Each video has its Markdown inside, unless you left it out. Open the MP4 in the app and go on."],
  ["Can it speak other languages?", "Not yet. The text on the screen can be in any language, and the voices are English for now."],
];

const WAS = readFilm(`${FRONT}## What we promise\n\n- :clock: Answer: Within two days\n- :archive: Backup: Kept for a week\n- :lock: Access: Only our team`);
const IS = readFilm(`${FRONT}## What we promise\n\n- :clock: Answer: Within one day\n- :archive: Backup: Kept for a month\n- :lock: Access: Only our team`);
function Versions() {
  const [ref, near] = useNear<HTMLDivElement>();
  return <div ref={ref} className="grid min-h-60 gap-4 md:grid-cols-2">{near && <><Side name="Before" film={WAS} /><Side name="Now" film={IS} /></>}</div>;
}
function Side({ name, film }: { name: string; film: typeof WAS }) {
  return <figure><figcaption className="mb-2 font-medium">{name}</figcaption><div className="overflow-hidden rounded-xl"><Still ready={useReady(film)} className="" /></div></figure>;
}

const SHOWN = ["cycle", "hub", "layers", "chat", "diff", "versus", "line", "terminal", "checklist"];
function One({ id }: { id: string }) {
  const film = useMemo(() => {
    const f = readFilm(setSetting(setSetting(ANIMATIONS.find((a) => a.id === id)!.example, "credit", "false"), "theme", "dark"));
    f.scenes[0].use ??= id;
    return f;
  }, [id]);
  return <Still ready={useReady(film)} />;
}
function Animations() {
  const [ref, near] = useNear<HTMLUListElement>();
  return (
    <ul ref={ref} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {SHOWN.map((id) => <li key={id} className="overflow-hidden rounded-xl border border-zinc-800"><div className="aspect-video bg-zinc-900">{near && <One id={id} />}</div><p className="px-4 py-3 text-sm font-medium">{id}</p></li>)}
    </ul>
  );
}

export function Home() {
  useDarkPage();
  useSmooth();
  useEffect(() => { document.title = "md2video · One Markdown file becomes a film"; }, []);
  return (
    <div className="min-h-dvh bg-zinc-950 text-base text-zinc-50 selection:bg-rose-300 selection:text-zinc-950">
      <Nav name="md2video" github={REPO} links={[["#why", "Why"], ["#versions", "Versions"], ["#ai", "Your AI"], ["#animations", "Animations"], [`${REPO}/blob/main/docs/guide.md`, "Guide"]]}><a href="/app" className="flex h-10 items-center rounded-lg border border-zinc-800 px-4 whitespace-nowrap text-sm font-medium outline-none hover:bg-zinc-900 focus-visible:ring-3 focus-visible:ring-zinc-50">Open app</a></Nav>
      <main>
        <Hero title="Write Markdown. Get the film." text="Write what happens, or let your AI write it. Your browser draws it, speaks it and saves the MP4.">
          <div className="flex flex-wrap gap-2"><a href="/app" className={MAIN_BUTTON}><Clapperboard className="size-5" /> Make a film</a><a href="#demo" className={SIDE_BUTTON}>See it move</a></div>
        </Hero>
        <Demo />
        <Pains title="Everybody likes a short video. Nobody has the time to make one." items={PAINS} />
        <Field id="versions" title="A new version, and you see the difference" text="Compare with the last video, with any commit in Git, or with an old MP4. Each scene stands there before and now."><Versions /></Field>
        <Section id="ai" title="Your AI is the director" text="It knows every animation by what it is good for. You say what the film is about."><YourAi ask="Make a one-minute film about how our deployment works." answer={<><p>It is ready: 5 scenes. It begins with the problem, and then the diagram builds itself.</p><p className="mt-3">The check found one arrow without a number. I put that right.</p><p className="mt-5 border-t border-zinc-800 pt-4 text-sm text-zinc-400">Used: film_guide, find_animation, check_film, make_video</p></>} ways={WAYS} /></Section>
        <Section id="animations" title={`${ANIMATIONS.filter((a) => a.example).length} ways to show it`} text="Point at one to see it move. In the app you find them by what you want to say, and not by their name."><Animations /></Section>
        <Section id="features" title="Everything a film needs" text="And nothing to install. The command is there for those who like the terminal."><Points items={FEATURES} /></Section>
        <Questions items={FAQ} />
        <Closing title="What should people understand?"><a href="/app" className={MAIN_BUTTON}>Make a film <ArrowRight className="size-4" /></a></Closing>
      </main>
      <Tour here="md2video" stops={STOPS}><a href="/app" className={MAIN_BUTTON}>Make a film <ArrowRight className="size-4" /></a></Tour>
      <Footer name="md2video" links={[["/app", "App"], [`${REPO}/blob/main/docs/guide.md`, "Guide"], ["/llms.txt", "For AI"], [`${REPO}/blob/main/CONTRIBUTING.md`, "Add an animation"], [REPO, "GitHub"]]} />
    </div>
  );
}
