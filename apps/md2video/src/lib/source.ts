/**
 * Every MP4 has the text it was made from inside, as its comment. So a film can always be opened and changed again, and
 * one can see whether a video is still of the newest version of its file. `source: false` in the file leaves it out.
 */
const FIRST = /^md2video film, version \d+\n/;
export const asComment = (md: string, version: number) => `md2video film, version ${version}\n${md}`;

/** The path to the comment: each box is inside the one before it, after so many bytes. */
const PATH = [["moov", 0], ["udta", 0], ["meta", 4], ["ilst", 0], ["\u00a9cmt", 0], ["data", 8]] as const;
type Read = (from: number, to: number) => Promise<Uint8Array>;

/** The text of a film out of an MP4, or null. It only reads the few places it needs, so a long film is no problem. */
export async function sourceIn(size: number, read: Read): Promise<string | null> {
  let [at, end] = [0, size];
  for (const [name, skip] of PATH) {
    let found = false;
    while (at + 8 <= end) {
      const head = await read(at, Math.min(at + 16, end));
      const view = new DataView(head.buffer, head.byteOffset, head.byteLength);
      let long = view.getUint32(0);
      let start = 8;
      if (long === 1 && head.length === 16) [long, start] = [Number(view.getBigUint64(8)), 16];
      else if (long === 0) long = end - at;
      if (long < start || at + long > end) return null;
      if (String.fromCharCode(...head.subarray(4, 8)) === name) {
        [at, end, found] = [at + start + skip, at + long, true];
        break;
      }
      at += long;
    }
    if (!found) return null;
  }
  // No film has so much text. A file that says so is broken.
  if (end - at > 5_000_000 || end < at) return null;
  const text = new TextDecoder().decode(await read(at, end));
  return FIRST.test(text) ? text.replace(FIRST, "") : null;
}
export const sourceOf = (file: Blob) => sourceIn(file.size, async (from, to) => new Uint8Array(await file.slice(from, to).arrayBuffer()));
