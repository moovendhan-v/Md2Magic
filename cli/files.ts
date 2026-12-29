import { existsSync, readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { basename, dirname, resolve } from "node:path";
import { icons } from "lucide";
import { LAYOUTS } from "../src/layouts/index.ts";
import { check, summary, written } from "../src/lib/check.ts";
import { readDoc } from "../src/lib/doc.ts";
import { find } from "../src/lib/find.ts";
import { sourceIn } from "../src/lib/pack.ts";

/** Something that the person can put right. It is shown without the place in the code. */
export class Say extends Error {}
/** The website, which is inside of the package. */
export const WEB = fileURLToPath(new URL("./web/", import.meta.url));

export function doc(named?: string): string {
  if (named) {
    if (!existsSync(named)) throw new Say(`There is no file ${named}.`);
    return resolve(named);
  }
  const here = readdirSync(".").filter((f) => f.endsWith(".md") && /^---\r?\n(?:.*\r?\n)*?app:\s*["']?md2image/.test(readFileSync(f, "utf8").slice(0, 2000)));
  if (here.length === 1) return resolve(here[0]);
  throw new Say(here.length ? `There is more than one file for md2image here. Name one: ${here.join(", ")}` : "Which file? For example: md2image post.md");
}
const camel = (id: string) => id.split("-").map((p) => p.charAt(0).toUpperCase() + p.slice(1)).join("");
export const isIcon = (id: string) => camel(id) in icons;
export function checked(file: string, md: string): { text: string; bad: boolean } {
  const notes = check(md, LAYOUTS, isIcon);
  for (const { ref } of readDoc(md).sheets) if (ref && !/^https:/i.test(ref.path) && !existsSync(resolve(dirname(file), ref.path))) notes.push({ level: "error", line: ref.line, text: `There is no file \`${ref.path}\` beside ${basename(file)}.` });
  const bad = notes.some((n) => n.level === "error");
  return { bad, text: [written(basename(file), notes), `${basename(file)}: ${bad ? "please put the errors right" : "ready"}, ${summary(md)}`].filter(Boolean).join("\n") };
}
export const layouts = (words = "") => find(LAYOUTS, words);
export const shown = (list: typeof LAYOUTS, examples = true) => list.map((a) => `${a.id}: ${a.about}${examples ? `\n\n${a.example.trim().replace(/^/gm, "    ")}\n` : ""}`).join("\n");
/** The Markdown that is inside of a PNG. */
export function textIn(path: string): string {
  if (!existsSync(path)) throw new Say(`There is no file ${path}.`);
  const md = sourceIn(readFileSync(path));
  if (md === null) throw new Say(`${path} doesn't have its text inside. Only a PNG from md2image does, and most websites take the text out.`);
  return md;
}
