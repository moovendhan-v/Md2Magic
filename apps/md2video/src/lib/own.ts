import { local } from "./local.ts";
import { isOfRepo, nameOfPicture, repoPicture } from "./repo.ts";

/**
 * Files of your own in a film: music, pictures and videos. A file from the computer stays in this browser and is known by
 * its name, and one from the internet by its address. With `npx @cybertechmind/md2magic-video` it lies beside the film.
 */
const STORE = "md2video-own";
const at = (name: string) => `/own/${encodeURIComponent(name)}`;
export class NotHere extends Error {}
export const isLink = (id: string) => /^https:\/\//i.test(id);
const store = () => caches.open(STORE);

async function same(a: Blob, b: Blob) {
  if (a.size !== b.size) return false;
  const [x, y] = await Promise.all([a, b].map(async (v) => new Uint8Array(await crypto.subtle.digest("SHA-256", await v.arrayBuffer()))));
  return x.every((v, i) => v === y[i]);
}
/** A name that can stand in the text of a film. */
const nameOf = (name: string) => name.replace(/[^\p{L}\p{N}._ -]+/gu, " ").replace(/\s+/g, " ").replace(/^[. ]+/, "").trim().slice(-80);
export async function keepOwn(file: File): Promise<string> {
  const wanted = nameOf(file.name) || "file";
  // Another file with the same name gets another one, so that a film that has the first stays as it is.
  for (let i = 1; ; i++) {
    const name = i === 1 ? wanted : wanted.replace(/(\.\w+)?$/, (end) => ` ${i}${end}`);
    if (local && !local.makes) {
      if (await local.keep(name, file)) return name;
      continue;
    }
    const all = await store();
    const there = await all.match(at(name));
    if (there && !(await same(await there.blob(), file))) continue;
    if (!there) await all.put(at(name), new Response(file, { headers: { "Content-Type": file.type || "application/octet-stream" } })).catch(() => { throw new Error("There is no room for this file in your browser."); });
    void navigator.storage?.persist?.();
    return name;
  }
}
export async function ownNames(): Promise<string[]> {
  if (!("caches" in window)) return [];
  const all = await (await store()).keys();
  return all.map((r) => decodeURIComponent(new URL(r.url).pathname.slice(5))).filter((n) => !isLink(n)).reverse();
}
export const dropOwn = async (name: string) => void (await (await store()).delete(at(name)));

/** The page behind some links is not the file, but one knows where that is. */
const direct = (url: string) => url.replace(/^https:\/\/github\.com\/([^/]+\/[^/]+)\/(?:blob|raw)\//, "https://raw.githubusercontent.com/$1/");
export async function ownFile(id: string): Promise<Blob> {
  if (local && !isLink(id)) {
    const file = await local.beside(id);
    if (file) return file;
    throw new NotHere(`There is no file “${id}” beside the film.`);
  }
  // A picture of the repository is as it is there now. One with this name that was chosen here is better than none.
  const ofRepo = isOfRepo(id);
  if (ofRepo) {
    const file = await repoPicture(id);
    if (file) return file;
  }
  const kept = await (await store().catch(() => null))?.match(at(ofRepo ? nameOfPicture(id).split("/").pop()! : id));
  if (kept) return kept.blob();
  if (ofRepo) throw new NotHere(`There is no picture “${nameOfPicture(id)}” in the repository.`);
  const beside = isLink(id) ? null : await repoPicture(id);
  if (beside) return beside;
  if (!isLink(id)) throw new NotHere(`“${id}” is not in this browser. Choose the file again.`);
  const answer = await fetch(direct(id), { credentials: "omit", referrerPolicy: "no-referrer" }).catch(() => null);
  if (!answer) throw new NotHere(`${new URL(id).hostname} doesn't let other pages load this. Download the file and choose it from your computer.`);
  if (!answer.ok) throw new NotHere(`${new URL(id).hostname} has no such file (${answer.status}).`);
  if (/^text\/html/.test(answer.headers.get("content-type") ?? "")) throw new NotHere("This link leads to a page and not to a file. A link to the file itself is needed.");
  const file = await answer.blob();
  // Kept, so that the film stays the same, also without a connection.
  await (await store().catch(() => null))?.put(at(id), new Response(file)).catch(() => {});
  return file;
}
