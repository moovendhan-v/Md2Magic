import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { CopyIt } from "@/components/learn";
import { TASKFLOW } from "@/lib/products";

const RUN = `git clone https://github.com/moovendhan-v/TaskTracker
cd TaskTracker
./scripts/prod.sh up`;

const FACTS = [
  ["It follows your pull requests", "Connect a repository, and a task moves on when its pull request opens or merges."],
  ["Your AI can work in it", "An MCP server lets Claude and other tools read and change tasks, and never lets them delete."],
  ["Its docs open in Md2Magic", "Write pages in Markdown, with slides and diagrams. Tasks that you name in the text show their live status."],
];

/** The team's tasks, in an app that people run themselves. */
export function TaskFlow() {
  return (
    <div className="bg-taskflow-field text-zinc-950">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-8 sm:py-20 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:items-center lg:gap-14">
        <div>
          <h2 className="font-display text-3xl font-extrabold tracking-tight text-balance sm:text-5xl">You explained it. Now plan the work in TaskFlow.</h2>
          <p className="mt-5 text-lg leading-relaxed">Boards, sprints, time and docs for a team of developers. It is free, and you host it on your own server, so your tasks stay with you.</p>
          <dl className="mt-7 divide-y divide-current/25 border-y border-current/25">
            {FACTS.map(([title, text]) => (
              <div key={title} className="py-3.5">
                <dt className="font-semibold">{title}</dt>
                <dd className="mt-0.5 leading-relaxed">{text}</dd>
              </div>
            ))}
          </dl>
        </div>
        <img src="/_md2magic/shots/taskflow.webp" srcSet="/_md2magic/shots/taskflow-640.webp 640w, /_md2magic/shots/taskflow.webp 1400w" sizes="(min-width: 1024px) 50vw, 100vw" width={1400} height={1065} loading="lazy" alt="A project in TaskFlow: tasks by status, each with its people, priority and dates." className="h-auto w-full rounded-xl shadow-2xl shadow-black/40" />
        <div className="rounded-xl bg-zinc-950 p-5 text-zinc-200 sm:p-7 lg:col-span-2 lg:grid lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end lg:gap-10">
          <div>
            <h3 className="text-xl font-semibold tracking-tight text-white">Run it on your computer</h3>
            <p className="mt-1 leading-relaxed text-zinc-400">You need Docker. The script makes the passwords, starts everything, and tells you how to make the first account.</p>
            <pre className="mt-4 font-mono text-sm leading-7 break-words whitespace-pre-wrap">{RUN}</pre>
          </div>
          <div className="dark mt-5 flex flex-wrap items-center gap-x-6 gap-y-3 lg:mt-0">
            <CopyIt text={RUN} />
            <Link to="/docs/$page" params={{ page: "taskflow" }} className="flex min-h-11 items-center rounded-md font-medium text-white underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-white/60">Host it for a team</Link>
            <a href={TASKFLOW} className="flex min-h-11 items-center gap-1.5 rounded-md font-medium text-white underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-white/60">See TaskFlow <ArrowRight className="size-4" aria-hidden /></a>
          </div>
        </div>
      </div>
    </div>
  );
}
