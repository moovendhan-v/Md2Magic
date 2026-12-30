/** Writes one line between the two `---` at the top of a file, and leaves the rest as it is. */
export function setSetting(md: string, name: string, value: string) {
  const m = /^---[ \t]*\r?\n([\s\S]*?)\r?\n---[ \t]*(?=\r?\n|$)/.exec(md);
  if (!m) return `---\napp: md2video\n${name}: ${value}\n---\n\n${md}`;
  const line = new RegExp(`^${name}:.*$`, "m");
  const front = line.test(m[1]) ? m[1].replace(line, () => `${name}: ${value}`) : `${m[1]}\n${name}: ${value}`;
  return `---\n${front}\n---${md.slice(m[0].length)}`;
}
