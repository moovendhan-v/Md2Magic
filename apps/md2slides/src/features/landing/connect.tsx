"use client";

import { useState } from "react";
import { Icon } from "@/components/common/icon";
import { AI_INTRO, AI_RESULT, AI_SETUP } from "./content";
import { OneSlide } from "./one-slide";
import { FOCUS, Section } from "./parts";

const TAB = `min-h-10 flex-1 rounded-lg px-3 py-1.5 text-sm font-medium ${FOCUS}`;

/** Connect an AI: pick the plugin, MCP or UTCP, pick the app, copy the setup. */
export function Connect() {
  const [way, setWay] = useState(AI_SETUP[0]);
  const [clientName, setClientName] = useState(AI_SETUP[0].clients[0].name);
  const [copied, setCopied] = useState(false);
  const client = way.clients.find((c) => c.name === clientName) ?? way.clients[0];
  const copy = () =>
    navigator.clipboard?.writeText(client.code).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    });
  return (
    <Section id="ai" title={AI_INTRO.title} text={AI_INTRO.sub}>
      <div className="grid gap-3 lg:grid-cols-2">
        <div className="flex flex-col gap-5 rounded-2xl bg-slides-field p-5 text-white sm:p-8">
          <p className="ml-auto max-w-[85%] rounded-2xl rounded-br-md bg-white px-4 py-3 font-medium [overflow-wrap:anywhere] text-zinc-950">{way.prompt}</p>
          <div className="max-w-[92%] rounded-2xl rounded-bl-md bg-zinc-950 p-4">
            <OneSlide md={AI_RESULT} label="The first slide of the new deck" className="rounded-lg" />
            <p className="mt-3 flex items-start gap-2 text-sm"><Icon name="check-circle" className="mt-0.5 text-base text-emerald-400" /> <span className="min-w-0 [overflow-wrap:anywhere]">{way.result[0]}</span></p>
            <p className="mt-1 flex items-start gap-2 text-sm text-zinc-400"><Icon name="link" className="mt-0.5 text-base" /> <span className="min-w-0 [overflow-wrap:anywhere]">{way.result[1]}</span></p>
          </div>
        </div>
        <div className="flex min-w-0 flex-col rounded-2xl border border-zinc-800 p-5 sm:p-8">
          <div role="group" aria-label="How to connect" className="flex gap-1 rounded-xl border border-zinc-800 p-1">
            {AI_SETUP.map((w) => (
              <button key={w.id} type="button" aria-pressed={w === way} onClick={() => setWay(w)} className={`${TAB} ${w === way ? "bg-zinc-50 text-zinc-950" : "text-zinc-400 hover:text-zinc-50"}`}>{w.name}</button>
            ))}
          </div>
          <p className="mt-5 leading-relaxed text-zinc-400">{way.about}</p>
          <div role="group" aria-label={`${way.name} setup for`} className="mt-5 flex flex-wrap gap-x-5 gap-y-1">
            {way.clients.map((c) => (
              <button key={c.name} type="button" aria-pressed={c === client} onClick={() => setClientName(c.name)} className={`min-h-10 border-b-2 text-sm font-medium ${FOCUS} ${c === client ? "border-zinc-50" : "border-transparent text-zinc-400 hover:text-zinc-50"}`}>{c.name}</button>
            ))}
          </div>
          <p className="mt-4">{client.how}</p>
          <pre aria-label={`${way.name} setup for ${client.name}`} className="mt-3 flex-1 rounded-lg bg-zinc-900 p-4 font-mono text-[13px] leading-relaxed [overflow-wrap:anywhere] whitespace-pre-wrap text-zinc-200">{client.code}</pre>
          <button type="button" onClick={copy} className={`mt-4 flex h-11 items-center gap-2 self-start rounded-lg bg-zinc-50 px-5 font-medium text-zinc-950 hover:bg-zinc-200 ${FOCUS}`}>
            <Icon name={copied ? "check" : "copy"} /> <span aria-live="polite">{copied ? "Copied" : "Copy"}</span>
          </button>
        </div>
      </div>
    </Section>
  );
}
