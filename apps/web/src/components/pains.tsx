import { type ReactNode, useEffect, useRef, useState } from "react";

const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
/** How long the problem is shown before it is solved. */
const PAIN = 1300;
const MOVE = "transition-all duration-700 ease-[cubic-bezier(.3,1.25,.5,1)] motion-reduce:transition-none";
const FADE = "transition-opacity duration-500 motion-reduce:transition-none";
const at = (x: number, y: number, more = "") => ({ transform: `translate(${x}px, ${y}px) ${more}` });
const seen = (on: boolean) => ({ opacity: on ? 1 : 0 });
const LABEL = "text-[11px] font-medium";

type Scene = (p: { on: boolean }) => ReactNode;

/** A wiki page, a deck and a drawing become one file. */
const OneFile: Scene = ({ on }) => (
  <>
    <g className={MOVE} style={{ ...at(200, 110, `scale(${on ? 1 : 0.6})`), ...seen(on) }}>
      <rect x={-68} y={-102} width={136} height={204} rx={10} className="fill-white" />
      <text x={-54} y={-84} className="fill-zinc-500 font-mono text-[10px]">shop.md</text>
    </g>
    {([["wiki", "fill-docs-field", 66, 78, -9], ["deck", "fill-slides-field", 330, 66, 8], ["drawing", "fill-arch-field", 214, 158, -4]] as const).map(([name, fill, x, y, turn], i) => (
      <g key={name} className={MOVE} style={{ ...(on ? at(200, -46 + 110 + i * 58, "scale(1)") : at(x, y, `rotate(${turn}deg) scale(1.12)`)), transitionDelay: `${i * 90}ms` }}>
        <rect x={-54} y={-25} width={108} height={50} rx={6} className={fill} />
        {i === 0 && <g className="stroke-zinc-950" strokeWidth={3.5} strokeLinecap="round"><path d="M-42-11H4M-42 0H38M-42 11H22" /></g>}
        {i === 1 && <g className="fill-white"><rect x={-42} y={-14} width={44} height={6} rx={2} /><rect x={-42} y={0} width={24} height={14} rx={2} /><rect x={-13} y={0} width={24} height={14} rx={2} /><rect x={16} y={0} width={24} height={14} rx={2} /></g>}
        {i === 2 && <g className="fill-white stroke-white" strokeWidth={2.5}><path d="M-24 0H24M0 0V0" /><rect x={-42} y={-8} width={18} height={16} rx={3} /><rect x={-9} y={-8} width={18} height={16} rx={3} /><rect x={24} y={-8} width={18} height={16} rx={3} /></g>}
        <text y={41} textAnchor="middle" className={`${LABEL} ${FADE} fill-muted-foreground`} style={seen(!on)}>{name}</text>
      </g>
    ))}
  </>
);

/** A new part of the system is in the diagram, but not in the slides. */
const InStep: Scene = ({ on }) => (
  <>
    {(["diagram", "slides"] as const).map((name, i) => {
      const has = i === 0 || on;
      return (
        <g key={name} style={at(24 + i * 184, 34)}>
          <rect width={168} height={126} rx={10} className="fill-white" />
          <g className="stroke-zinc-400" strokeWidth={2}><path d="M52 38H78M52 88H78M65 38V88" fill="none" /></g>
          <rect x={18} y={24} width={34} height={28} rx={5} className="fill-zinc-300" /><rect x={18} y={74} width={34} height={28} rx={5} className="fill-zinc-300" />
          <path d="M84 63H114" strokeWidth={2} className="stroke-zinc-400" /><rect x={66} y={49} width={34} height={28} rx={5} className="fill-zinc-300" />
          <rect x={114} y={49} width={36} height={28} rx={5} fill="none" strokeWidth={2} strokeDasharray="4 4" className={`stroke-red-500 ${FADE}`} style={seen(!has)} />
          <text x={132} y={68} textAnchor="middle" className={`fill-red-500 text-[15px] font-bold ${FADE}`} style={seen(!has)}>?</text>
          <g className={MOVE} style={{ ...at(132, 63, `scale(${has ? 1 : 0})`) }}><rect x={-18} y={-14} width={36} height={28} rx={5} className="fill-slides-field" /><path d="M-5 0H5M0-5V5" strokeWidth={2.5} strokeLinecap="round" className="stroke-white" /></g>
          <text x={84} y={148} textAnchor="middle" className={`${LABEL} fill-current`}>{name}</text>
          <g className={MOVE} style={at(154, 6, `scale(${has ? 1 : 0})`)}><circle r={12} className="fill-emerald-600" /><path d="M-5 0l4 4 6-8" fill="none" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" className="stroke-white" /></g>
        </g>
      );
    })}
  </>
);

const DOTS = [[40, 40], [40, 110], [40, 180], [120, 40], [120, 110], [120, 180], [200, 40], [200, 110], [200, 180], [280, 40], [280, 110], [280, 180], [360, 40], [360, 110], [360, 180]];
const LINES = [[0, 4], [1, 3], [2, 4], [2, 5], [3, 7], [5, 7], [5, 8], [6, 10], [8, 10], [3, 6], [9, 13], [11, 13], [8, 11], [6, 9], [10, 14], [10, 12]];
/** Everything at once, and then the way of one request. */
const StepByStep: Scene = ({ on }) => (
  <g className={`${MOVE} duration-1000!`} style={on ? at(-180, -99, "scale(1.9)") : at(0, 0, "scale(1)")}>
    <g className={FADE} style={{ opacity: on ? 0.25 : 1 }}>
      {LINES.map(([a, b]) => <path key={`${a}-${b}`} d={`M${DOTS[a]}L${DOTS[b]}`} strokeWidth={1.5} className="stroke-current opacity-50" />)}
      {DOTS.map(([x, y], i) => <rect key={i} x={x - 15} y={y - 12} width={30} height={24} rx={5} className="fill-zinc-400" />)}
    </g>
    <path d="M120 110H280" strokeWidth={3} pathLength={1} className={`stroke-white ${MOVE} duration-1000!`} style={{ strokeDasharray: 1, strokeDashoffset: on ? 0 : 1, transitionDelay: on ? "500ms" : "0ms" }} />
    {[4, 7, 10].map((n, i) => (
      <g key={n} className={MOVE} style={{ ...at(DOTS[n][0], DOTS[n][1], `scale(${on ? 1 : 0})`), transitionDelay: on ? `${400 + i * 300}ms` : "0ms" }}>
        <rect x={-17} y={-14} width={34} height={28} rx={6} className="fill-white" /><text y={5} textAnchor="middle" className="fill-arch-field text-[14px] font-bold">{i + 1}</text>
      </g>
    ))}
  </g>
);

const BARS = [16, 34, 58, 40, 70, 48, 26, 62, 44, 74, 36, 54, 22, 42, 18];
/** A silent file begins to speak. */
const Speaks: Scene = ({ on }) => (
  <>
    {BARS.map((h, i) => (
      <g key={i} style={at(62 + i * 20, 92)}>
        <g className={MOVE} style={{ transform: `scaleY(${on ? h / 74 : 0.06})`, transitionDelay: `${i * 35}ms` }}>
          <rect x={-5} y={-37} width={10} height={74} rx={5} className={`fill-current ${on ? "bar" : ""}`} style={{ animationDelay: `${800 + i * 90}ms` }} />
        </g>
      </g>
    ))}
    <g className={MOVE} style={{ ...at(200, on ? 176 : 196), ...seen(on), transitionDelay: on ? "450ms" : "0ms" }}>
      <rect x={-98} y={-17} width={196} height={34} rx={17} className="fill-zinc-950" />
      <g className="stroke-white" fill="none" strokeWidth={2}><rect x={-81} y={-3} width={13} height={10} rx={2} className="fill-white" /><path d="M-78-3v-3a3.5 3.5 0 0 1 7 0v3" /></g>
      <text x={-56} y={4} className="fill-white font-mono text-[11px]">md2magic…/s/k3Qw9</text>
    </g>
  </>
);

/** One version with a question mark, and then all of them. */
const Versions: Scene = ({ on }) => (
  <>
    <path d="M60 178H340" strokeWidth={2.5} pathLength={1} className={`stroke-current opacity-40 ${MOVE}`} style={{ strokeDasharray: 1, strokeDashoffset: on ? 0 : 1 }} />
    {(["Mar", "Jun", "today"] as const).map((when, i) => (
      <g key={when} className={MOVE} style={{ ...at(on ? 80 + i * 120 : 200, 0), opacity: on || i === 2 ? 1 : 0, transitionDelay: on ? `${(2 - i) * 90}ms` : "0ms" }}>
        <rect x={-46} y={40} width={92} height={100} rx={9} className="fill-white" />
        {[0, 1, 2].map((n) => <g key={n}><rect x={-30} y={54 + n * 26} width={60} height={18} rx={4} className={n > i ? "fill-transparent stroke-zinc-300" : n === i && i ? "fill-emerald-500" : "fill-zinc-300"} strokeDasharray={n > i ? "3 3" : undefined} /></g>)}
        <circle cy={178} r={6} className={i === 2 ? "fill-current" : "fill-emerald-500"} style={seen(on)} />
        <text y={204} textAnchor="middle" className={`${LABEL} fill-current`} style={seen(on)}>{when}</text>
      </g>
    ))}
    <text x={278} y={106} textAnchor="middle" className={`fill-muted-foreground font-display text-[44px] font-extrabold ${FADE}`} style={seen(!on)}>?</text>
  </>
);

const LINE = [92, 100, 84, 96, 70, 98, 88, 94, 60];
/** A wall of text in a chat shrinks to a link, and a page opens out of it. */
const Learn: Scene = ({ on }) => (
  <>
    <g className={MOVE} style={on ? at(82, 164, "scale(.62)") : at(200, 112, "scale(1)")}>
      <rect x={-112} y={-96} width={224} height={192} rx={16} className="fill-zinc-300" />
      <g className={FADE} style={seen(!on)}>{LINE.map((w, i) => <rect key={i} x={-94} y={-78 + i * 18} width={w * 1.88} height={8} rx={4} className="fill-zinc-500" />)}</g>
      <g className={`${FADE} fill-none stroke-slides-field`} style={seen(on)} strokeWidth={12} strokeLinecap="round"><path d="M-14 14L14-14M-4-30l12-12a24 24 0 0 1 34 34l-12 12M4 30l-12 12a24 24 0 0 1-34-34l12-12" /></g>
    </g>
    <g className={MOVE} style={{ ...at(on ? 262 : 82, on ? 110 : 164, `scale(${on ? 1 : 0})`), transitionDelay: on ? "350ms" : "0ms" }}>
      <rect x={-98} y={-90} width={196} height={180} rx={12} className="fill-white stroke-zinc-300" />
      <rect x={-80} y={-72} width={92} height={11} rx={4} className="fill-zinc-900" /><rect x={-80} y={-52} width={150} height={6} rx={3} className="fill-zinc-300" />
      <rect x={-80} y={-34} width={160} height={58} rx={7} className="fill-arch-field" />
      <path d="M-52-5H52" strokeWidth={2.5} className="stroke-white" />{[-52, 0, 52].map((x) => <rect key={x} x={x - 13} y={-15} width={26} height={20} rx={4} className="fill-white" />)}
      {[["fill-slides-field", -80], ["fill-docs-field", 4]].map(([fill, x]) => <rect key={x} x={x as number} y={34} width={76} height={42} rx={6} className={fill as string} />)}
      <path d="M-50 47l14 8-14 8z" className="fill-white" /><path d="M20 48H64M20 57H54" strokeWidth={4} strokeLinecap="round" className="stroke-zinc-950" />
    </g>
  </>
);

/** Tables that nobody can explain get their reasons. */
const Reasons: Scene = ({ on }) => (
  <>
    <g className={`stroke-current ${FADE}`} strokeWidth={2} fill="none" opacity={0.6}><path d="M130 72H164Q176 72 176 84V122Q176 134 188 134H206" /></g>
    {([["orders", 30, 34, "One purchase"], ["refunds", 206, 88, "Money that went back"]] as const).map(([name, x, y, why], i) => (
      <g key={name} style={at(x, y)}>
        <rect width={i ? 164 : 100} height={92} rx={9} className="fill-white" />
        <path d={`M0 28V9a9 9 0 0 1 9-9H${i ? 155 : 91}a9 9 0 0 1 9 9V28z`} className="fill-zinc-200" />
        <text x={12} y={19} className="fill-zinc-950 text-[13px] font-semibold">{name}</text>
        {[0, 1].map((n) => <rect key={n} x={12} y={40 + n * 14} width={n ? 44 : 62} height={6} rx={3} className="fill-zinc-300" />)}
        <text x={12} y={82} className={`fill-red-600 text-[13px] font-bold ${FADE}`} style={seen(!on)}>why?</text>
        <text x={12} y={82} className={`fill-emerald-800 text-[11px] font-semibold ${FADE}`} style={{ ...seen(on), transitionDelay: on ? `${200 + i * 250}ms` : "0ms" }}>{why}</text>
      </g>
    ))}
  </>
);

/** The calls of an app after a change of the API: one breaks, until somebody says which. */
const Calls: Scene = ({ on }) => (
  <>
    {(["GET /parcels", "POST /parcels", "GET /lockers"] as const).map((call, i) => {
      const [fix, fill] = [["fine", "fill-zinc-500"], ["update", "fill-amber-700"], ["new", "fill-emerald-700"]][i];
      return (
        <g key={call} style={at(44, 28 + i * 58)}>
          <rect width={312} height={46} rx={9} className="fill-white" />
          <text x={18} y={28} className="fill-zinc-950 font-mono text-[13px] font-semibold">{call}</text>
          <text x={292} y={29} textAnchor="end" className={`fill-zinc-400 text-[16px] font-bold ${FADE}`} style={seen(!on)}>?</text>
          <g className={MOVE} style={{ ...at(on ? 0 : 16, 0), ...seen(on), transitionDelay: on ? `${i * 140}ms` : "0ms" }}><text x={292} y={28} textAnchor="end" className={`text-[13px] font-semibold ${fill}`}>{fix}</text></g>
        </g>
      );
    })}
  </>
);

const PAINS: { pain: string; fix: string; scene: Scene; /** What the stage looks like once it is solved. */ field?: string }[] = [
  { pain: "Wiki, deck, drawing", fix: "One file", scene: OneFile },
  { pain: "Slides are out of date", fix: "Change it once", scene: InStep, field: "bg-slides-field text-white" },
  { pain: "Too big to follow", fix: "It plays step by step", scene: StepByStep, field: "bg-arch-field text-white" },
  { pain: "“You had to be there”", fix: "The file explains itself", scene: Speaks, field: "bg-docs-field text-zinc-950" },
  { pain: "What was it in March?", fix: "Every version is there", scene: Versions },
  { pain: "Why is this table here?", fix: "Every table has a reason", scene: Reasons, field: "bg-db-field text-white" },
  { pain: "The API changed again", fix: "You see what to update", scene: Calls, field: "bg-api-field text-white" },
  { pain: "The AI’s answer is a wall of text", fix: "A page you can follow", scene: Learn },
];

/** What developers struggle with when they explain a system, each solved in front of their eyes. */
export function Pains() {
  /** Null: each is solved when it comes into sight. */
  const [all, setAll] = useState<boolean | null>(null);
  const [solved, setSolved] = useState(0);
  const on = all ?? solved > 0;
  return (
    <>
      <div role="group" aria-label="Show it" className="mt-8 flex w-fit rounded-xl border p-1">
        {([[false, "Without"], [true, "With Md2Magic"]] as const).map(([v, name]) => <button key={name} type="button" aria-pressed={on === v} onClick={() => setAll(v)} className={`h-10 rounded-lg px-4 font-medium outline-none transition-colors duration-300 focus-visible:ring-3 focus-visible:ring-ring/50 ${on === v ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}>{name}</button>)}
      </div>
      <ul className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {PAINS.map((p) => <Pain key={p.fix} {...p} all={all} onSolved={() => setSolved((n) => n + 1)} />)}
      </ul>
    </>
  );
}

function Pain({ pain, fix, scene: Scene, field, all, onSolved }: (typeof PAINS)[number] & { all: boolean | null; onSolved(): void }) {
  const box = useRef<HTMLLIElement>(null);
  const [done, setDone] = useState(false);
  const tell = useRef(onSolved);
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const watch = new IntersectionObserver((seen) => {
      // The newest one: a busy page gets several at once.
      const e = seen.at(-1)!;
      if (!e.isIntersecting) return;
      watch.disconnect();
      timer = setTimeout(() => {
        setDone(true);
        tell.current();
      }, still() ? 0 : PAIN);
    }, { threshold: 0.6 });
    if (box.current) watch.observe(box.current);
    return () => {
      watch.disconnect();
      clearTimeout(timer);
    };
  }, []);
  const on = all ?? done;
  return (
    <li ref={box} className={`flex flex-col overflow-hidden rounded-2xl border transition-colors duration-700 motion-reduce:transition-none ${on && field ? `${field} border-transparent` : "bg-card"}`}>
      <svg viewBox="0 0 400 220" aria-hidden className="mx-auto w-full flex-1 overflow-hidden"><Scene on={on} /></svg>
      <div className="px-5 pt-1 pb-5 sm:px-6 sm:pb-6">
        <p className={`relative w-fit transition-opacity duration-500 ${on ? "opacity-70" : ""}`}>{pain}<span aria-hidden className={`absolute top-1/2 left-0 h-0.5 bg-current transition-[width] duration-500 motion-reduce:transition-none ${on ? "w-full" : "w-0"}`} /></p>
        <p className={`mt-1 font-display text-2xl font-bold tracking-tight ${MOVE} ${on ? "" : "translate-y-3 opacity-0"}`}>{fix}</p>
      </div>
    </li>
  );
}
