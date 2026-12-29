import { execFileSync } from "node:child_process";
import { closeSync, existsSync, openSync, readdirSync, readFileSync, readSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { basename, dirname, resolve } from "node:path";
import { ANIMATIONS } from "../src/animations/index.ts";
import { check, summary, written } from "../src/lib/check.ts";
import { changes, inWords } from "../src/lib/changes.ts";
import { readFilm } from "../src/lib/film.ts";
import { sourceIn } from "../src/lib/source.ts";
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
  for (const { ref } of readFilm(md).scenes) if (ref && !/^https:/i.test(ref.path) && !existsSync(resolve(dirname(file), ref.path))) notes.push({ level: "error", line: ref.line, text: `There is no file \`${ref.path}\` beside ${basename(file)}.` });
  const bad = notes.some((n) => n.level === "error");
  return { bad, text: [written(basename(file), notes), `${basename(file)}: ${bad ? "please put the errors right" : "ready"}, ${summary(md)}`].filter(Boolean).join("\n") };
}
let meaning: ReturnType<typeof readModel> | undefined;
export function animations(words = "") {
  meaning ??= (() => { const b = readFileSync(`${WEB}model.bin`); return readModel(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) as ArrayBuffer); })();
  return find(ANIMATIONS.filter((a) => a.example), words, meaning).map((f) => f.item);
}
export const shown = (list: typeof ANIMATIONS, examples = true) => list.map((a) => `${a.id}: ${a.about}${examples ? `\n\n${a.example.trim().replace(/^/gm, "    ")}\n` : ""}`).join("\n");

const git = (file: string, ...args: string[]) => execFileSync("git", args, { cwd: dirname(resolve(file)), encoding: "utf8", maxBuffer: 1 << 26, stdio: ["ignore", "pipe", "ignore"] });
export interface Commit { id: string; about: string; title: string }
/** The commits that changed a file, the newest first. None if Git isn't there or doesn't know it. */
export function commits(file: string): Commit[] {
  try {
    return git(file, "log", "-40", "--format=%h%x1f%as%x1f%an%x1f%s", "--", basename(file)).split("\n").filter(Boolean).map((l) => { const [id, date, author, title] = l.split("\x1f"); return { id, about: `${date}, ${author}`, title }; });
  } catch { return []; }
}
/** A file as it was in a commit, a branch or a tag. */
export function at(file: string, ref: string): string {
  // What begins with a dash would be an option for Git.
  if (!/^[\w][\w./~^@{}-]*$/.test(ref)) throw new Say(`“${ref}” is no version.`);
  try { return git(file, "show", `${ref}:./${basename(file)}`); } catch { throw new Say(`Git has no ${basename(file)} in “${ref}”.`); }
}
/** The text that a video was made from, or null. */
export async function sourceOfVideo(video: string): Promise<string | null> {
  const fd = openSync(video, "r");
  try {
    return await sourceIn(statSync(video).size, async (from, to) => { const b = new Uint8Array(to - from); readSync(fd, b, 0, b.length, from); return b; });
  } finally { closeSync(fd); }
}
/** The film in a Markdown file or in a video. */
export async function textIn(path: string): Promise<string> {
  if (!existsSync(path)) throw new Say(`There is no file ${path}.`);
  if (!/\.mp4$/i.test(path)) return readFileSync(path, "utf8");
  const md = await sourceOfVideo(path);
  if (md === null) throw new Say(`${path} doesn't have the text of its film inside. Only videos that md2video made do.`);
  return md;
}
/** What changed in a film since a commit, an older file or a video. Without one, since the last commit. */
export async function changed(file: string, since = "HEAD"): Promise<string> {
  const was = existsSync(since) ? await textIn(since) : at(file, since);
  return inWords(changes(readFilm(was), readFilm(await textIn(file))));
}
/** Whether the video beside a film is of an older version of it. */
export async function outdated(file: string, md: string): Promise<string> {
  const video = file.replace(/\.[^./\\]+$/, "") + ".mp4";
  const was = existsSync(video) ? await sourceOfVideo(video) : null;
  if (was === null || was === md) return "";
  const { settings, scenes } = changes(readFilm(was), readFilm(md));
  return settings.length || scenes.length ? `${basename(video)} is of an older version of this film. Make it again, or see: md2video changes ${basename(file)} ${basename(video)}` : "";
}
