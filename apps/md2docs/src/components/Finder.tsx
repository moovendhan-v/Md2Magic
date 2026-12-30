//@ts-nocheck
/* Ctrl K: find a document, a file in a repository or a ready document, or start a new one. */
import { useEffect, useMemo, useRef, useState } from "react";
import { useDocStore } from "@/store/useDocStore";
import { useGitStore } from "@/store/useGitStore";
import { useOpen } from "@/components/Opener";
import { useDocuments, useStarter, Kbd } from "@/components/Home";
import { STARTERS } from "@/lib/starters";
import { cn } from "@/lib/utils";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { BookMarked, FileText, House, LayoutTemplate, Moon, Plus, Search } from "lucide-react";

const plain = (s = "") => s.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");

/* The words around the first place it is found. */
function around(text, q) {
  const at = plain(text).indexOf(q);
  if (at < 0) return "";
  const from = Math.max(0, at - 24);
  return `${from ? "…" : ""}${text.slice(from, at + q.length + 40).replace(/\s+/g, " ").replace(/[#*`|>]/g, "").trim()}…`;
}

function Results({ onClose }) {
  const open = useOpen();
  const start = useStarter();
  const docs = useDocuments();
  const { repos, paths } = useGitStore();
  const [text, setText] = useState("");
  const [at, setAt] = useState(0);
  const list = useRef(null);
  const q = plain(text.trim());

  const found = useMemo(() => {
    const has = (s) => plain(s).includes(q);
    const mine = docs.map((d) => ({ d, rank: !q || has(d.title) ? 0 : has(`${d.where} ${d.path || ""}`) ? 1 : has(d.text) ? 2 : 9 }))
      .filter((x) => x.rank < 9).sort((a, b) => a.rank - b.rank).slice(0, q ? 8 : 6)
      .map(({ d, rank }) => ({ id: d.id, Icon: FileText, name: d.title, note: rank === 2 ? around(d.text, q) : d.where, go: () => (d.key ? open.file(d.repo, d.path) : open.doc(d.id)) }));
    const known = new Set(docs.map((d) => d.key));
    const files = !q ? [] : repos.flatMap((r) => (paths[r.id] || []).filter((p) => /\.(md|markdown)$/i.test(p) && has(p) && !known.has(`${r.id}::${p}`))
      .map((p) => ({ id: `${r.id}/${p}`, Icon: BookMarked, name: p.split("/").pop(), note: [r.id.split("/")[1], ...p.split("/").slice(0, -1)].join(" / "), go: () => open.file(r.id, p) }))).slice(0, 8);
    const ready = STARTERS.filter((s) => q && has(`${s.name} ${s.about} ${s.words}`)).map((s) => ({ id: s.id, Icon: LayoutTemplate, name: `Start from: ${s.name}`, note: s.about, go: () => start(s) }));
    const fresh = { id: "new", Icon: Plus, name: q ? `New document called “${text.trim()}”` : "New document", go: () => (q ? open.text(`# ${text.trim()}\n\n`) : open.blank()) };
    const rest = [
      { id: "home", Icon: House, name: "All documents", words: "home recent", go: () => open.home() },
      { id: "templates", Icon: LayoutTemplate, name: "Templates", words: "designs", go: () => open.home("templates") },
      { id: "theme", Icon: Moon, name: "Switch between dark and light", words: "theme mode", go: () => { const s = useDocStore.getState(); s.setDark(!s.dark, true); } },
    ].filter((x) => !q || has(`${x.name} ${x.words}`));
    return [...mine, ...files, ...ready, fresh, ...rest];
  }, [docs, repos, paths, q]);

  useEffect(() => setAt(0), [q]);
  useEffect(() => { list.current?.children[at]?.scrollIntoView({ block: "nearest" }); }, [at]);
  const go = (item) => { onClose(); item?.go(); };
  const onKeyDown = (e) => {
    if (e.key === "Enter") { e.preventDefault(); go(found[at]); }
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    setAt((at + (e.key === "ArrowDown" ? 1 : found.length - 1)) % found.length);
  };
  return (
    <>
      <div className="flex items-center gap-3 border-b px-4 py-3.5">
        <Search className="h-[18px] w-[18px] shrink-0 text-muted-foreground" />
        <input autoFocus role="combobox" aria-expanded="true" aria-controls="found" aria-activedescendant={`found-${at}`} aria-label="Search" placeholder="Find a document, or start one"
          value={text} onChange={(e) => setText(e.target.value)} onKeyDown={onKeyDown} className="min-w-0 flex-1 bg-transparent text-base caret-primary outline-none placeholder:text-muted-foreground" />
        <Kbd>Esc</Kbd>
      </div>
      <ul ref={list} id="found" role="listbox" aria-label="Results" className="max-h-[min(420px,60vh)] overflow-y-auto p-2">
        {found.map((x, i) => (
          <li key={x.id} id={`found-${i}`} role="option" aria-selected={i === at} onPointerMove={() => i !== at && setAt(i)} onClick={() => go(x)}
            className={cn("flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5", i === at && "bg-muted")}>
            <x.Icon className="h-[18px] w-[18px] shrink-0 text-muted-foreground" strokeWidth={1.75} />
            <span className="min-w-0 flex-1"><span className="block truncate text-sm font-medium">{x.name}</span>{x.note && <span className="block truncate text-[13px] text-muted-foreground">{x.note}</span>}</span>
            {i === at && <Kbd>Enter</Kbd>}
          </li>
        ))}
      </ul>
    </>
  );
}

export default function Finder({ open, onOpenChange }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent plain aria-describedby={undefined} className="top-[13vh] max-w-[min(640px,calc(100vw-24px))] translate-y-0 gap-0 overflow-hidden rounded-2xl p-0 shadow-2xl sm:rounded-2xl">
        <DialogTitle className="sr-only">Search</DialogTitle>
        {open && <Results onClose={() => onOpenChange(false)} />}
      </DialogContent>
    </Dialog>
  );
}
