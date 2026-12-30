//@ts-nocheck
/* How the document looks: the few choices that matter most, and a door to all the others. */
import { useEffect, useMemo, useState } from "react";
import { useDocStore } from "@/store/useDocStore";
import { useViewStyles } from "@/store/viewStyles";
import { chooseTemplate, choosePage, chooseCover } from "@/store/fileSettings";
import { TEMPLATES } from "@/lib/templates";
import { cn } from "@/lib/utils";
import CustomizePanel, { FONT_OPTIONS } from "@/components/CustomizePanel";
import { MiniDoc } from "@/components/TemplateGallery";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeft, ChevronRight, MousePointerClick, Plus, RectangleHorizontal, RectangleVertical, X } from "lucide-react";

const COLOURS = [["Navy", "#0b2265"], ["Teal", "#0f766e"], ["Amber", "#b45309"], ["Violet", "#7443e6"], ["Red", "#be123c"], ["Black", "#18181b"]];
const FAVOURITES = ["boardroom", "proposal", "editorial", "technical"];

function Choice({ label, value, options, onChange }) {
  return (
    <div role="radiogroup" aria-label={label} className="flex gap-1 rounded-[10px] bg-muted p-[3px]">
      {options.map(([id, name, icon]) => (
        <button key={id} type="button" role="radio" aria-checked={value === id} onClick={() => onChange(id)}
          className={cn("flex flex-1 items-center justify-center gap-1.5 rounded-[7px] py-1.5 text-[13px] font-medium", value === id ? "bg-background shadow-sm dark:bg-secondary" : "text-muted-foreground hover:text-foreground")}>
          {icon}{name}
        </button>
      ))}
    </div>
  );
}
const Part = ({ title, end, children }) => (
  <section><div className="mb-2 flex items-center justify-between text-sm font-medium"><h3>{title}</h3>{end}</div>{children}</section>
);

export default function DesignPanel({ onClose, onAll }) {
  const templateKey = useDocStore((s) => s.templateKey);
  const custom = useDocStore((s) => s.customTemplates);
  const styles = useDocStore((s) => s.styles);
  const setColour = useDocStore((s) => s.setColour);
  const updateStyle = useDocStore((s) => s.updateStyle);
  const compact = useDocStore((s) => s.compact);
  const setCompact = useDocStore((s) => s.setCompact);
  const view = useViewStyles(); // with what the file itself asks for
  const all = useMemo(() => ({ ...TEMPLATES, ...custom }), [custom]);
  const [more, setMore] = useState(false);

  // three designs that stay where they are; another choice takes the first place
  const [three, setThree] = useState(() => [...new Set([templateKey, ...FAVOURITES])].slice(0, 3));
  useEffect(() => {
    if (!three.includes(templateKey)) setThree([templateKey, ...three.slice(0, 2)]);
  }, [templateKey]);

  const colour = styles.title.color.toLowerCase();
  const own = !COLOURS.some(([, c]) => c === colour);
  const fonts = FONT_OPTIONS.some((f) => f.value === styles.page.fontFamily) ? FONT_OPTIONS
    : [{ label: styles.page.fontFamily.split(",")[0].replace(/['"]/g, ""), value: styles.page.fontFamily }, ...FONT_OPTIONS];
  // compact mode has margins of its own; a template may have four sizes, which is none of the three
  const asked = (compact ? styles : view).page.margin || "normal";
  const margin = typeof asked === "object" ? "" : asked;

  if (more) {
    return (
      <div className="flex h-full flex-col">
        <div className="flex shrink-0 items-center gap-1 px-3 pb-2 pt-4">
          <button type="button" aria-label="Back to design" onClick={() => setMore(false)} className="rounded-lg p-2 text-muted-foreground hover:bg-muted hover:text-foreground"><ArrowLeft className="h-4 w-4" /></button>
          <h2 className="display flex-1 text-[20px]">More options</h2>
          {onClose && <button type="button" aria-label="Close design" onClick={onClose} className="rounded-lg p-2 text-muted-foreground hover:bg-muted hover:text-foreground"><X className="h-4 w-4" /></button>}
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-5"><CustomizePanel /></div>
      </div>
    );
  }
  return (
    <div className="flex h-full flex-col gap-5 overflow-y-auto px-5 py-4">
      <div className="flex shrink-0 items-center">
        <h2 className="display flex-1 text-[20px]">Design</h2>
        {onClose && <button type="button" aria-label="Close design" onClick={onClose} className="-mr-2 rounded-lg p-2 text-muted-foreground hover:bg-muted hover:text-foreground"><X className="h-4 w-4" /></button>}
      </div>
      <Part title="Template" end={<button type="button" onClick={onAll} className="text-primary hover:underline">See all {Object.keys(all).length}</button>}>
        <div role="radiogroup" aria-label="Template" className="grid grid-cols-3 gap-2.5">
          {three.filter((k) => all[k]).map((k) => (
            <button key={k} type="button" role="radio" aria-checked={k === templateKey} aria-label={all[k].name} onClick={() => chooseTemplate(k)} className="group min-w-0 outline-none">
              <span className={cn("block h-[84px] overflow-hidden rounded-lg border bg-white group-focus-visible:ring-2 group-focus-visible:ring-ring", k === templateKey && "outline outline-2 outline-offset-2 outline-primary")}>
                <span className="block w-[180%] origin-top-left text-left scale-[.556]"><MiniDoc styles={all[k].styles} /></span>
              </span>
              <span className={cn("mt-1.5 block truncate text-xs", k === templateKey ? "font-medium" : "text-muted-foreground")}>{all[k].name}</span>
            </button>
          ))}
        </div>
      </Part>
      <Part title="Colour">
        <div role="radiogroup" aria-label="Colour" className="flex gap-2.5">
          {COLOURS.map(([name, c]) => (
            <button key={c} type="button" role="radio" aria-checked={c === colour} aria-label={name} title={name} onClick={() => setColour(c)}
              className={cn("h-[26px] w-[26px] rounded-full ring-1 ring-inset ring-white/20", c === colour && "outline outline-2 outline-offset-[3px] outline-foreground")} style={{ background: c }} />
          ))}
          <label title="Any colour" className={cn("relative grid h-[26px] w-[26px] cursor-pointer place-items-center rounded-full border border-dashed border-muted-foreground focus-within:ring-2 focus-within:ring-ring", own && "border-solid")}
            style={own ? { background: colour } : undefined}>
            {!own && <Plus className="h-3.5 w-3.5" />}
            <input type="color" aria-label="Any colour" value={/^#[0-9a-f]{6}$/.test(colour) ? colour : "#000000"} onChange={(e) => setColour(e.target.value)} className="absolute inset-0 cursor-pointer opacity-0" />
          </label>
        </div>
      </Part>
      <Part title="Font">
        <Select value={styles.page.fontFamily} onValueChange={(v) => updateStyle("page", "fontFamily", v)}>
          <SelectTrigger aria-label="Font" className="h-9 rounded-lg text-sm"><SelectValue /></SelectTrigger>
          <SelectContent>{fonts.map((f) => <SelectItem key={f.value} value={f.value}><span style={{ fontFamily: f.value }}>{f.label}</span></SelectItem>)}</SelectContent>
        </Select>
      </Part>
      <Part title="Page">
        <Choice label="Page" value={view.page.orientation || "portrait"} onChange={(v) => choosePage("orientation", v)}
          options={[["portrait", "Portrait", <RectangleVertical key="i" className="h-[15px] w-[15px]" />], ["landscape", "Landscape", <RectangleHorizontal key="i" className="h-[15px] w-[15px]" />]]} />
      </Part>
      <Part title="Margins">
        <Choice label="Margins" value={margin} onChange={(v) => choosePage("margin", v)} options={[["narrow", "Narrow"], ["normal", "Normal"], ["wide", "Wide"]]} />
      </Part>
      <label className="flex items-center justify-between text-sm font-medium">Cover page<Switch aria-label="Cover page" checked={!!view.coverPage?.enabled} onCheckedChange={chooseCover} /></label>
      <label className="flex items-center justify-between text-sm font-medium">
        <span>Compact<span className="block text-[13px] font-normal text-muted-foreground">Tighter text, fewer pages</span></span>
        <Switch aria-label="Compact" checked={compact} onCheckedChange={(v) => setCompact(v)} />
      </label>
      <button type="button" onClick={() => setMore(true)} className="-mx-2 flex items-center gap-2 rounded-lg px-2 py-2 text-left hover:bg-muted">
        <span className="flex-1"><span className="block text-sm font-medium">More options</span><span className="block text-[13px] text-muted-foreground">Header, footer, contents, tables, code, watermark</span></span>
        <ChevronRight className="h-4 w-4" />
      </button>
      <p className="mt-auto flex shrink-0 items-start gap-2.5 rounded-[10px] bg-muted p-3 text-[13px] leading-snug text-muted-foreground"><MousePointerClick className="h-[18px] w-[18px] shrink-0" />Or click anything on the page to change just that.</p>
    </div>
  );
}
