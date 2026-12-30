import { compose } from "../lib/compose.ts";
import { type Block, type Draw, font, lift, panel, text, wide } from "../lib/draw.ts";
import { icon } from "../lib/icons.ts";
import type { Layout } from "./kit.ts";

const WORDS = /^(?:abstract|as|async|await|break|case|catch|class|const|continue|def|default|do|elif|else|enum|export|extends|final|finally|fn|for|from|func|function|go|if|impl|implements|import|in|interface|is|let|match|mut|namespace|new|nil|None|not|null|or|and|package|pass|private|protected|public|return|self|static|string|int|struct|super|switch|this|throw|True|False|true|false|try|type|use|using|var|void|while|with|yield|select|insert|update|delete|where|create|table|join|on|order|by|group|values|into|set)$/i;
const PIECE = /(\/\/.*$|(?<=^|\s)#.*$|--\s.*$|\/\*.*?\*\/)|("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`)|\b(\d[\d._]*)\b|([A-Za-z_$][\w$]*)(?=(\s*\()?)|(\s+|.)/g;
function* colored(line: string): Generator<[string, string]> {
  for (const [s, comment, said, number, word, call] of line.matchAll(PIECE)) yield [s, comment ? "#8b8b94" : said ? "#86efac" : number ? "#fdba74" : word ? (WORDS.test(word) ? "#f9a8d4" : call ? "#93c5fd" : "#e4e4e7") : "#a1a1aa"];
}

/** A window with lines of code. It is dark, also in a light image. */
function editor({ c, u, sheet }: Draw, lines: string[], how: { name: string; numbers: boolean; paint(line: string, i: number): Iterable<[string, string]>; back?(line: string): string | undefined }): Block {
  void sheet;
  const longest = Math.max(...lines.map((l) => l.length), 18);
  const side = how.numbers ? 3.2 : 0;
  const of = (s: number) => { font(c, 32 * u * s, "mono", 500); return { px: 32 * u * s, letter: wide(c, "0") }; };
  return {
    most: 1.4,
    high(w, s) { const { px, letter } = of(s); return (longest + side) * letter + 72 * u * s > w ? Infinity : lines.length * px * 1.56 + 66 * u * s + 60 * u; },
    draw(r, s) {
      lift(c, true, u, () => panel(c, r, 22 * u, "#111113", "#27272a", 2 * u));
      ["#f87171", "#fbbf24", "#34d399"].forEach((color, i) => panel(c, { x: r.x + (28 + i * 26) * u, y: r.y + 24 * u, w: 14 * u, h: 14 * u }, 7 * u, color));
      c.textBaseline = "alphabetic"; c.textAlign = "left";
      font(c, 22 * u, "mono", 500);
      c.fillStyle = "#a1a1aa";
      c.fillText(how.name, r.x + 120 * u, r.y + 38.5 * u);
      const { px, letter } = of(s);
      const x0 = r.x + 36 * u * s;
      lines.forEach((line, i) => {
        const top = r.y + 60 * u + 30 * u * s + i * px * 1.56;
        const y = top + px * 1.1;
        const back = how.back?.(line);
        if (back) { c.fillStyle = back; c.fillRect(r.x + 2 * u, top, r.w - 4 * u, px * 1.56); }
        font(c, px, "mono", 500);
        if (how.numbers) { c.fillStyle = "#71717a"; c.textAlign = "right"; c.fillText(String(i + 1), x0 + 2 * letter, y); c.textAlign = "left"; }
        let x = x0 + side * letter;
        for (const [part, color] of how.paint(line, i)) { c.fillStyle = color; c.fillText(part, x, y); x += part.length * letter; }
      });
    },
  };
}
const flat = (lines: string[]) => { const all = lines.map((l) => l.replace(/\t/g, "  ").trimEnd()); while (all.length > 1 && !all.at(-1)) all.pop(); return all; };

export const code: Layout = {
  id: "code", about: "Code in a window, with colours. Up to about 20 lines. The word after the language is the name of the file. In a `diff` block, lines with `+` and `-` are marked.", like: "snippet source function example tip diff change",
  needs: { what: "a code block", has: (s) => !!s.code },
  suits: (s) => (s.code ? 8 : 0),
  example: "## Wait for all of them at once\n\n```ts load.ts\nconst [user, orders] = await Promise.all([\n  getUser(id),\n  getOrders(id),\n]);\n```\n",
  draw(d) {
    const { code: k } = d.sheet;
    if (!k) return compose(d, {});
    const diff = k.language === "diff";
    const lines = flat(k.lines);
    compose(d, { broad: Math.max(...lines.map((l) => l.length)) > 52, body: editor(d, lines, {
      name: k.name || k.language, numbers: !diff && lines.length > 1,
      paint: diff ? (l) => [[l, /^\+/.test(l) ? "#86efac" : /^-/.test(l) ? "#fca5a5" : "#d4d4d8"]] : colored,
      back: diff ? (l) => (/^\+/.test(l) ? "rgb(34 197 94 / .14)" : /^-/.test(l) ? "rgb(239 68 68 / .14)" : undefined) : undefined,
    }) });
  },
};
export const terminal: Layout = {
  id: "terminal", about: "Commands and their answers. For a code block marked `console`, with `$ ` before each command.", like: "shell command line cli install console bash",
  needs: { what: "a code block", has: (s) => !!s.code },
  suits: (s) => (s.code && /^(console|terminal|shell-session)$/.test(s.code.language) ? 9 : 0),
  example: "## One command, and it runs\n\n```console\n$ npx create-my-app shop\nCreating shop\nReady in 4 seconds\n$ npm run dev\nOpen http://localhost:3000\n```\n",
  draw(d) {
    const { code: k } = d.sheet;
    if (!k) return compose(d, {});
    compose(d, { body: editor(d, flat(k.lines), { name: k.name || "Terminal", numbers: false, paint: (l) => (l.startsWith("$ ") ? [["$ ", "#34d399"], [l.slice(2), "#fafafa"]] : [[l, "#a1a1aa"]]) }) });
  },
};
export const chat: Layout = {
  id: "chat", about: "A conversation. For a list such as `- You: Text`. The first one who writes is on the right. Choose it with `@use chat`.", like: "messages dialog prompt answer ai support funny",
  needs: { what: "a list such as `- You: Text`", has: (s) => s.items.length > 1 && s.items.every((i) => i.text) },
  suits: () => 0,
  example: "## Every Friday\n\n@use chat\n\n- You: It is only a small change\n- Production: Is it?\n- You: One line\n- Production: We talk on Monday\n",
  draw(d) {
    const { c, u, colors, icons, sheet: { items } } = d;
    const dd = { ...d, colors: { ...colors, box: undefined } };
    const said = items.map((it) => ({ it, mine: it.title === items[0].title, t: text(dd, it.text, 36, { color: it.title === items[0].title ? colors.on : colors.text, lead: 1.32 }) }));
    const pad = (s: number) => 30 * u * s;
    const wideOf = (w: number, s: number, t: string) => { font(c, 36 * u * s); return Math.min(w * 0.8, wide(c, t) + 2 * pad(s) + 2); };
    // The name stands above the first of several messages.
    const named = (i: number) => (!i || items[i - 1].title !== items[i].title ? 44 : 0);
    const high = (i: number, w: number, s: number) => said[i].t.high(wideOf(w, s, items[i].text) - 2 * pad(s), s) + pad(s) * 1.5 + named(i) * u * s;
    compose(d, { body: { grow: 1.25, high: (w, s) => said.reduce((n, _, i) => n + high(i, w, s), 0) + 20 * u * s * (said.length - 1), draw(r, s) {
      const all = said.map((_, i) => high(i, r.w, s));
      const space = (r.h - all.reduce((a, b) => a + b, 0)) / Math.max(1, said.length - 1);
      let y = r.y;
      said.forEach(({ it, mine, t }, i) => {
        const w = wideOf(r.w, s, it.text);
        const x = mine ? r.x + r.w - w : r.x;
        const top = named(i) * u * s;
        if (top) {
          font(c, 26 * u * s, "sans", 600);
          c.fillStyle = colors.soft; c.textBaseline = "alphabetic"; c.textAlign = mine ? "right" : "left";
          const has = it.icon && icons[it.icon] ? 36 * u * s : 0;
          if (has) icon(c, icons, it.icon!, mine ? r.x + r.w - 32 * u * s : r.x + 4 * u * s, y + 2 * u * s, 27 * u * s, colors.ink);
          c.fillText(it.title, mine ? r.x + r.w - 6 * u * s - has : r.x + 6 * u * s + has, y + 27 * u * s);
        }
        const box = { x, y: y + top, w, h: all[i] - top };
        d.marks?.push({ ...box, sheet: d.sheet.id, what: "item", n: i });
        panel(c, box, 30 * u * s, mine ? colors.accent : colors.card);
        t.draw({ x: x + pad(s), y: box.y + pad(s) * 0.75, w: w - 2 * pad(s), h: box.h }, s);
        y += all[i] + space;
      });
    } } });
  },
};
