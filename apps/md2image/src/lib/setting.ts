import { frontOf } from "./doc.ts";

/** Writes one line between the two `---` at the top of a file, and leaves the rest as it is. */
export function setSetting(md: string, name: string, value: string) {
  const flat = md.replace(/\r\n?/g, "\n");
  const m = frontOf(flat)[1] === flat ? null : /^---[ \t]*\n([\s\S]*?)\n---[ \t]*(?=\n|$)/.exec(flat);
  if (!m) return `---\napp: md2image\n${name}: ${value}\n---\n\n${flat}`;
  const line = new RegExp(`^${name}:.*$`, "m");
  const front = line.test(m[1]) ? m[1].replace(line, () => `${name}: ${value}`) : `${m[1]}\n${name}: ${value}`;
  return `---\n${front}\n---${flat.slice(m[0].length)}`;
}
/** A colour and a handle need quotes, because `#` begins a comment in YAML, and `@` is not allowed. */
export const quoted = (v: string) => (/^[#@]/.test(v) ? `"${v}"` : v);
