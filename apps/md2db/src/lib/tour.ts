import { facts, why } from "./explain.ts";
import type { Schema, Table } from "./schema.ts";

/* A tour says why each table is there, one after the other. */

export interface Step { /** Nothing for the first one, which is about all of it. */ table?: string; title: string; text: string }

const plain = (s: string) => s.replace(/\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/(\*\*|__|`)/g, "").replace(/\s+/g, " ").trim();
/** Longer notes are for reading. */
const reason = (t: { note?: string }) => (t.note && t.note.length < 260 && !/^\s*([#|>*-]|\d+\.) /m.test(t.note) ? plain(t.note) : why(t));

export function stepsOf(schema: Schema, name: string): Step[] {
  const inGroups = schema.groups.flatMap((g) => schema.tables.filter((t) => t.group === g.name));
  const all = [...new Set([...inGroups, ...schema.tables])];
  const explained = all.filter(reason);
  // Without any reasons, what the structure tells is better than nothing.
  const of = (t: Table): Step => ({ table: t.id, title: t.id, text: reason(t) || facts(schema, t).join(" ") });
  const tables = (explained.length ? explained : all).map(of);
  const n = schema.tables.length;
  const first = [reason(schema), `${n === 1 ? "It has one table" : `It has ${n} tables`}${explained.length && explained.length < n ? `, and ${explained.length} of them say why they are there` : ""}.`].filter(Boolean).join(" ");
  return [{ title: schema.name ?? name, text: first }, ...tables];
}

/** `order_items` is said as two words, and `user.id` without the dot. */
export const spoken = (s: Step) => `${s.title}. ${s.text}`.replace(/(?<=\w)_+(?=\w)/g, " ").replace(/(?<=[a-z])\.(?=[a-z])/gi, " ");
/** How long somebody needs to read it, in milliseconds. */
export const readingTime = (text: string) => Math.max(2500, text.split(/\s+/).length * 340 + 900);

interface Voice { lang: string; localService: boolean; default: boolean }
/** Only voices of the device: others would send the text to a server. English words need a voice for English. */
export function pickVoice<V extends Voice>(voices: readonly V[], text: string, mine: string): V | undefined {
  const here = voices.filter((v) => v.localService);
  const letters = text.replace(/[^\p{L}]/gu, "");
  const foreign = letters.length > 0 && letters.replace(/[a-z]/gi, "").length / letters.length > 0.2;
  const is = (v: V, lang: string) => v.lang.replace("_", "-").toLowerCase().startsWith(lang.toLowerCase());
  const lang = foreign ? mine.slice(0, 2) : "en";
  const fit = here.filter((v) => is(v, lang));
  return fit.find((v) => is(v, mine)) ?? fit.find((v) => v.default) ?? (lang === "en" ? fit.find((v) => is(v, "en-US")) : undefined) ?? fit[0];
}
