//@ts-nocheck
/* The small toolbar beside what was clicked on the page: for all of its kind, or for just this one. */
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useDocStore } from "@/store/useDocStore";
import { cn } from "@/lib/utils";
import { AlignCenter, AlignLeft, AlignRight, Bold, RotateCcw, SlidersHorizontal, Underline, X } from "lucide-react";

/* Where each kind keeps its look: [names, size, colour, more colours] */
const KINDS = {
  title: { all: "All titles", one: "This title", size: ["title", "fontSize"], colour: ["title", "color"], align: ["title", "align"], rule: ["title", "rule"] },
  heading: { all: "All headings", one: "This heading", size: ["heading", "fontSize"], colour: ["heading", "color"], rule: ["heading", "rule"] },
  paragraph: { all: "All text", one: "This paragraph", size: ["page", "fontSize"], colour: ["page", "textColor"] },
  list: { all: "All text", one: "This list", size: ["page", "fontSize"], colour: ["page", "textColor"] },
  table: { all: "All tables", colour: ["table", "headerBg"], colourName: "Head colour", second: ["table", "headerColor"], secondName: "Head text" },
  code: { all: "All code", one: "This code", colour: ["code", "bg"], css: "background", colourName: "Background", second: ["code", "color"], secondCss: "color", secondName: "Text colour" },
  blockquote: { all: "All quotes", colour: ["blockquote", "borderColor"], colourName: "Line colour", second: ["blockquote", "color"], secondName: "Text colour" },
};
export const hasQuickBar = (type) => type in KINDS;

const read = (css = "") => Object.fromEntries(css.split(";").map((p) => [p.slice(0, p.indexOf(":")).trim(), p.slice(p.indexOf(":") + 1).trim()]).filter(([k]) => k));
const write = (map) => Object.entries(map).filter(([, v]) => v).map(([k, v]) => `${k}:${v}`).join(";");
const hex = (c) => (/^#[0-9a-f]{6}$/i.test(c || "") ? c : /^#[0-9a-f]{3}$/i.test(c || "") ? `#${[...c.slice(1)].map((x) => x + x).join("")}` : "#888888");
const TOOL = "grid h-8 w-8 shrink-0 place-items-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground";

function Colour({ label, value, onChange }) {
  return (
    <label title={label} className={cn(TOOL, "relative cursor-pointer focus-within:ring-2 focus-within:ring-ring")}>
      <span className="h-[17px] w-[17px] rounded-full ring-1 ring-foreground/25" style={{ background: value }} />
      <input type="color" aria-label={label} value={hex(value)} onChange={(e) => onChange(e.target.value)} className="absolute inset-0 cursor-pointer opacity-0" />
    </label>
  );
}

/* `box` is where the clicked part is, inside `room` (the pages' scrolling area). */
export default function QuickBar({ type, eid, box, room, onMore, onClose }) {
  const styles = useDocStore((s) => s.styles);
  const update = useDocStore((s) => s.updateStyle);
  const setTemplateColour = (path, v) => update(path[0], path[1], v);
  const css = read(useDocStore((s) => s.elementOverrides[eid]));
  const { setElementOverride, clearElementOverride } = useDocStore.getState();
  const kind = KINDS[type];
  const changed = Object.keys(css).length > 0;
  const [one, setOne] = useState(changed && !!kind.one);
  const bar = useRef(null);
  const [left, setLeft] = useState(box.left);
  useEffect(() => setOne(changed && !!kind.one), [type, eid]);
  useLayoutEffect(() => {
    setLeft(Math.max(room.left + 8, Math.min(box.left, room.left + room.width - (bar.current?.offsetWidth || 0) - 8)));
  }, [box.left, room.left, room.width, one, type]);

  const value = (path) => styles[path[0]][path[1]];
  const setCss = (key, v) => {
    const next = write({ ...css, [key]: v });
    if (next) setElementOverride(eid, next); else clearElementOverride(eid);
  };
  const size = one ? parseFloat(css["font-size"]) || (kind.size && value(kind.size)) : kind.size && value(kind.size);
  const colour = (one && css[kind.css || "color"]) || value(kind.colour);
  const second = kind.second && ((one && css[kind.secondCss]) || value(kind.second));
  const align = (one && css["text-align"]) || (kind.align ? value(kind.align) : "left");
  const sizes = [...new Set([8, 9, 10, 11, 12, 13, 14, 16, 18, 20, 21, 22, 24, 26, 28, 32, 36, 40, 44, 48, size])].filter(Boolean).sort((a, b) => a - b);
  const Align = { left: AlignLeft, center: AlignCenter, right: AlignRight }[align] || AlignLeft;
  const nextAlign = { left: "center", center: "right", right: "left" }[align] || "center";
  const bold = css["font-weight"] ? css["font-weight"] === "bold" : type === "title" || type === "heading";

  return (
    <div ref={bar} role="toolbar" aria-label="Change the look" style={{ left, top: box.top + box.height + 10 }}
      className="absolute z-20 flex items-center gap-0.5 whitespace-nowrap rounded-xl border bg-popover p-1 text-popover-foreground shadow-2xl"
      onKeyDown={(e) => { if (e.key === "Escape") { e.stopPropagation(); onClose(); } }}>
      {kind.size && (
        <select aria-label="Size" value={size} onChange={(e) => (one ? setCss("font-size", `${e.target.value}pt`) : update(kind.size[0], kind.size[1], Number(e.target.value)))}
          className="h-8 cursor-pointer rounded-lg bg-transparent px-1.5 text-sm font-medium outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring [&>option]:bg-popover">
          {sizes.map((n) => <option key={n} value={n}>{n} pt</option>)}
        </select>
      )}
      <Colour label={kind.colourName || "Colour"} value={colour} onChange={(v) => (one ? setCss(kind.css || "color", v) : setTemplateColour(kind.colour, v))} />
      {kind.second && <Colour label={kind.secondName} value={second} onChange={(v) => (one ? setCss(kind.secondCss, v) : setTemplateColour(kind.second, v))} />}
      {one && kind.size && <button type="button" aria-label="Bold" title="Bold" aria-pressed={bold} onClick={() => setCss("font-weight", bold ? "normal" : "bold")} className={cn(TOOL, bold && "bg-muted text-foreground")}><Bold className="h-4 w-4" /></button>}
      {(kind.align || (one && kind.size)) && <button type="button" aria-label={`Align: ${align}`} title={`Align: ${align}`} onClick={() => (one ? setCss("text-align", nextAlign) : update("title", "align", nextAlign))} className={TOOL}><Align className="h-4 w-4" /></button>}
      {!one && kind.rule && <button type="button" aria-label="Line below" title="Line below" aria-pressed={!!value(kind.rule)} onClick={() => update(kind.rule[0], kind.rule[1], !value(kind.rule))} className={cn(TOOL, value(kind.rule) && "bg-muted text-foreground")}><Underline className="h-4 w-4" /></button>}
      <span className="mx-1 h-[18px] w-px bg-border" />
      {kind.one ? (
        <select aria-label="Change" value={one ? "one" : "all"} onChange={(e) => setOne(e.target.value === "one")}
          className="h-8 cursor-pointer rounded-lg bg-transparent px-1.5 text-sm font-medium outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring [&>option]:bg-popover">
          <option value="all">{kind.all}</option><option value="one">{kind.one}</option>
        </select>
      ) : <span className="px-1.5 text-sm font-medium">{kind.all}</span>}
      {changed && <button type="button" aria-label="Undo the changes of this one" title="Undo the changes of this one" onClick={() => { clearElementOverride(eid); setOne(false); }} className={TOOL}><RotateCcw className="h-4 w-4" /></button>}
      <button type="button" aria-label="More for this one" title="More for this one" onClick={onMore} className={TOOL}><SlidersHorizontal className="h-4 w-4" /></button>
      <button type="button" aria-label="Close" title="Close" onClick={onClose} className={TOOL}><X className="h-4 w-4" /></button>
    </div>
  );
}
