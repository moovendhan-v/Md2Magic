import { existsSync, readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { basename, resolve } from "node:path";
import { ANIMATIONS } from "../src/animations/index.ts";
import { check, summary, written } from "../src/lib/check.ts";
import { find } from "../src/lib/find.ts";
import { icons } from "lucide";
import { readModel } from "../src/lib/meaning.ts";

/** Something that the person can put right. It is shown without the place in the code. */
export class Say extends Error {}
/** The website, which is inside of the package. */
export const WEB = fileURLToPath(new URL("./web/", import.meta.url));

export function film(named?: string): string {
  if (named) {
    if (!existsSync(named)) throw new Say(`There is no file ${named}.`);
    return resolve(named);
  }
  const here = readdirSync(".").filter((f) => f.endsWith(".md") && /^---\r?\n(?:.*\r?\n)*?app:\s*["']?md2video/.test(readFileSync(f, "utf8").slice(0, 2000)));
  if (here.length === 1) return resolve(here[0]);
  throw new Say(here.length ? `There is more than one film here. Name one: ${here.join(", ")}` : "Which file? For example: md2video film.md");
}
const camel = (id: string) => id.split("-").map((p) => p.charAt(0).toUpperCase() + p.slice(1)).join("");
export const isIcon = (id: string) => camel(id) in icons;
export function checked(file: string, md: string): { text: string; bad: boolean } {
  const notes = check(md, ANIMATIONS, isIcon);
  const bad = notes.some((n) => n.level === "error");
  return { bad, text: [written(basename(file), notes), `${basename(file)}: ${bad ? "please put the errors right" : "ready"}, ${summary(md)}`].filter(Boolean).join("\n") };
}
let meaning: ReturnType<typeof readModel> | undefined;
export function animations(words = "") {
  meaning ??= (() => { const b = readFileSync(`${WEB}model.bin`); return readModel(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) as ArrayBuffer); })();
  return find(ANIMATIONS.filter((a) => a.example), words, meaning).map((f) => f.item);
}
export const shown = (list: typeof ANIMATIONS, examples = true) => list.map((a) => `${a.id}: ${a.about}${examples ? `\n\n${a.example.trim().replace(/^/gm, "    ")}\n` : ""}`).join("\n");
