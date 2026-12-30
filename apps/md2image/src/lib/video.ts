import { extraOf, extraText } from "./extras.ts";
import { readDoc, type Sheet } from "./doc.ts";

/** The same file as a film for md2video: the parts stay, and each one gets a sentence for the voice. */
const SITE = "https://md2video.cybertechmind.com";
const ANIMATIONS = new Set(["title", "cards", "steps", "checklist", "timeline", "number", "bars", "line", "compare", "versus", "quote", "chat", "code", "terminal", "diagram", "slide", "picture", "cover", "punch"]);
const ended = (s: string) => (/[.!?…]$/.test(s) ? s : `${s}.`);
function says(s: Sheet): string[] {
  const item = (i: { title: string; text: string }) => ended(i.text ? `${i.title}: ${i.text}` : i.title);
  const head = [s.title, s.text].filter(Boolean).map(ended).join(" ");
  const more = s.quote ? [ended(s.quote.text)]
    : s.table && s.table[0].length === 2 && s.table.length < 7 ? s.table.slice(1).map(([a, b]) => ended(`${a}: ${b}`))
    : s.number ? [ended(s.number.text.includes(s.number.value) ? s.number.text : `${s.number.value} ${s.number.text}`)]
    : s.columns ? s.columns.map((c) => `${ended(c.title)} ${c.items.map(item).join(" ")}`) : s.items.map(item);
  return [head, ...more].filter(Boolean);
}
export function toFilm(md: string): string {
  const doc = readDoc(md);
  const lines = md.replace(/\r\n?/g, "\n").split("\n");
  const { theme, accent } = doc.settings;
  const parts = doc.sheets.map((s, i) => {
    const raw = lines.slice(s.line - 1, (doc.sheets[i + 1]?.line ?? lines.length + 1) - 1);
    const out: string[] = [];
    let fence = "";
    let drop = false;
    for (const l of raw) {
      const f = /^ {0,3}(`{3,}|~{3,})[ \t]*([\w-]*)/.exec(l);
      if (fence) { if (!drop) out.push(l); if (f && f[1].startsWith(fence) && !f[2]) fence = ""; continue; }
      if (f) { fence = f[1]; drop = f[2].toLowerCase() === "caption"; if (!drop) out.push(l); continue; }
      const word = /^\s*@([a-z]+)\b[ \t]*:?[ \t]*(\S*)/i.exec(l);
      if (word?.[1].toLowerCase() === "add") {
        // What lies on top is written in the same way there.
        const e = extraOf(l.replace(/^\s*@add\b[ \t]*:?[ \t]*/i, ""));
        if (e && (e.kind !== "picture" || /^https:/.test(e.what))) out.push(`@add ${extraText(e)}`);
        continue;
      }
      if (word) { if (word[1].toLowerCase() === "use" && ANIMATIONS.has(word[2].toLowerCase())) out.push(l); continue; }
      // A picture of your own is only in this browser and on this website.
      const own = /^\s*!\[[^\]]*\]\(\s*<?(.+?)>?\s*\)\s*$/.exec(l);
      if (own && !/^https:/.test(own[1])) continue;
      out.push(/^#{1,2}\s/.test(l) ? l.replace(/\*\*|==/g, "").replace(/\s*<br\s*\/?>\s*/gi, " ") : l);
    }
    const lost = s.media && !/^https:/.test(s.media.src);
    return `${out.filter((l) => !lost || !/^@use\s/.test(l)).join("\n").replace(/\n{3,}/g, "\n\n").trim()}\n\n${says(s).map((t) => `@say ${t}`).join("\n")}`;
  });
  return `---\napp: md2video\nversion: 1\ntitle: ${doc.title}\nformat: wide\ntheme: ${theme}\naccent: "${accent}"\n---\n\n${parts.join("\n\n")}\n`;
}
/** Opens it in md2video. The text is behind `#`, which a browser never sends to a server. */
export const openFilm = (md: string) => void window.open(`${SITE}/app#film=${encodeURIComponent(md)}`, "_blank", "noopener");
