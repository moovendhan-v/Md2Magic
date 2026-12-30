import { animation } from "../kit";
import { clamp, ease, font, heading, lift, panel, since, spring, wide } from "@/lib/draw";
import { reveals } from "@/lib/time";

const WORDS = /^(?:abstract|as|async|await|break|case|catch|class|const|continue|def|default|do|elif|else|enum|export|extends|false|final|finally|fn|for|from|func|function|go|if|impl|implements|import|in|interface|is|let|match|mut|namespace|new|nil|None|not|null|or|and|package|pass|private|protected|public|return|self|static|string|int|struct|super|switch|this|throw|True|False|true|try|type|use|using|var|void|while|with|yield|select|insert|update|delete|where|create|table|join|on|order|by|group|values|into|set)$/i;
const PIECE = /(\/\/.*$|(?<=^|\s)#.*$|--\s.*$|\/\*.*?\*\/)|("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`)|\b(\d[\d._]*)\b|([A-Za-z_$][\w$]*)(?=(\s*\()?)|(\s+|.)/g;
function* colored(line: string): Generator<[string, string]> {
  for (const [s, comment, text, number, word, call] of line.matchAll(PIECE)) yield [s, comment ? "#71717a" : text ? "#86efac" : number ? "#fdba74" : word ? (WORDS.test(word) ? "#f9a8d4" : call ? "#93c5fd" : "#e4e4e7") : "#a1a1aa"];
}

export default animation({
  id: "code",
  about: "Code that is written line by line, with colours. For a code block of up to about 16 lines. The word after the language is the name of the file.",
  like: "source code; code snippet; function; example code; file",
  needs: { what: "a code block", has: (s) => !!s.code },
  suits: (s) => (s.code ? 8 : 0),
  draw(d) {
    const { c, page: { body }, scene, t } = d;
    heading(d);
    const code = scene.code ?? { lines: [], language: "", name: "", line: 0 };
    const lines = code.lines.map((l) => l.replace(/\t/g, "  "));
    const v = spring(since(t, scene.from + 0.3, 0.8));
    if (v <= 0 || !lines.length) return;
    const [pad, bar] = [40, 64];
    font(c, 100, "mono", 500);
    const letter = wide(c, "0") / 100;
    const longest = Math.max(...lines.map((l) => l.length), 24);
    const px = Math.min(40, (body.h - bar - pad * 2) / lines.length / 1.55, (body.w - pad * 2 - 70) / longest / letter);
    const step = px * 1.55;
    const h = bar + pad * 2 + lines.length * step;
    const r = { x: body.x, y: body.y + (body.h - h) / 2 + (1 - v) * 90, w: body.w, h };
    c.save();
    c.globalAlpha = Math.min(1, v * 1.4);
    lift(c, true, () => panel(c, r, 24, "#111113", "#27272a"));
    ["#f87171", "#fbbf24", "#34d399"].forEach((color, i) => panel(c, { x: r.x + 32 + i * 30, y: r.y + 25, w: 16, h: 16 }, 8, color));
    font(c, 24, "mono", 500);
    c.fillStyle = "#a1a1aa";
    c.textAlign = "left";
    c.textBaseline = "middle";
    c.fillText(code.name || code.language, r.x + 136, r.y + 34);
    const at = reveals(scene, lines);
    lines.forEach((line, i) => {
      // All of it is there well before the voice ends.
      const from = Math.min(at[i], scene.from + 0.8 + i * 0.35);
      const seen = clamp((t - from) / 0.5);
      if (seen <= 0) return;
      const y = r.y + bar + pad + (i + 0.5) * step;
      c.globalAlpha = 1;
      font(c, px, "mono", 450);
      c.fillStyle = "#52525b";
      c.fillText(String(i + 1), r.x + pad, y);
      let x = r.x + pad + 70;
      let left = Math.ceil(line.length * ease(seen));
      for (const [s, color] of colored(line)) {
        if (left <= 0) break;
        c.fillStyle = color;
        c.fillText(s.slice(0, left), x, y);
        x += Math.min(left, s.length) * letter * px;
        left -= s.length;
      }
      if (seen < 1) panel(c, { x: x + 4, y: y - px * 0.55, w: px * 0.12 + 2, h: px * 1.1 }, 2, "#fafafa");
    });
    c.restore();
  },
});
