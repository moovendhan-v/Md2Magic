import { useQueryClient } from "@tanstack/react-query";
import { ChevronsUpDown, FolderGit2, X } from "lucide-react";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { go } from "@/lib/address";
import { chosenRepo, hub } from "@/lib/repo";
import { draft, keepDraft } from "@/lib/use-api";

/** A page of Md2Magic over this one. It has the login, and this page does not. */
function Frame({ title, ask, onHear, onClose }: { title: string; ask: object; onHear: (m: { type: string } & Record<string, unknown>) => void; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const [ready, setReady] = useState(false);
  const [late, setLate] = useState(false);
  const now = useRef({ ask, onHear });
  useEffect(() => { now.current = { ask, onHear }; });
  useEffect(() => {
    dialog.current?.showModal();
    const timer = setTimeout(() => setLate(true), 25_000);
    const hear = (e: MessageEvent) => {
      const to = frame.current?.contentWindow;
      if (!to || e.source !== to || e.origin !== hub() || typeof e.data?.type !== "string") return;
      if (e.data.type !== "md2magic:ready") return now.current.onHear(e.data);
      clearTimeout(timer);
      setReady(true);
      to.postMessage({ type: "md2magic:shelf", dark: document.documentElement.classList.contains("dark"), ...now.current.ask }, hub());
    };
    addEventListener("message", hear);
    return () => { clearTimeout(timer); removeEventListener("message", hear); };
  }, []);
  return (
    <dialog ref={dialog} aria-label={title} onClose={onClose} onClick={(e) => e.target === dialog.current && dialog.current.close()} className="m-auto w-[min(94vw,32rem)] overflow-hidden rounded-2xl border bg-background p-0 text-foreground shadow-2xl backdrop:bg-black/60">
      <div className="flex items-center justify-between gap-3 border-b px-5 py-2.5">
        <h2 className="font-semibold">{title}</h2>
        <Button variant="ghost" size="icon" aria-label="Close" onClick={() => dialog.current?.close()}><X /></Button>
      </div>
      <div className="relative h-[28rem] max-h-[72dvh]">
        <iframe ref={frame} src={`${hub()}/shelf`} title={`${title}, by Md2Magic`} className={`size-full border-0 ${ready ? "" : "opacity-0"}`} />
        {!ready && <p role="status" className="absolute inset-0 grid place-items-center text-sm text-muted-foreground">{late ? "Md2Magic doesn't answer. Are you online?" : "Opening your repository"}</p>}
      </div>
    </dialog>
  );
}

/** Opens a file of the repository that all apps work in. Nothing on a website of its own, which has no login. */
export function YourRepo({ children, className = "", onPick }: { children?: ReactNode; className?: string; onPick?: () => void }) {
  const [open, setOpen] = useState(false);
  const [repo, setRepo] = useState(chosenRepo);
  useEffect(() => {
    const look = () => setRepo(chosenRepo());
    addEventListener("focus", look);
    return () => removeEventListener("focus", look);
  }, []);
  if (!hub()) return null;
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} title={repo ? `${repo}: the repository for all apps` : "Choose the repository for all apps"} className={`flex min-h-11 min-w-0 items-center gap-2.5 rounded-[10px] border px-2.5 py-1.5 text-left text-[13px] leading-snug outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 ${className}`}>
        <FolderGit2 aria-hidden className="size-4 shrink-0 opacity-75" />
        <span className="min-w-0 flex-1"><span className="block text-[11px] opacity-65">{children ?? "Repository for all apps"}</span><span className="block truncate font-semibold">{repo.split("/")[1] || "Choose one"}</span></span>
        <ChevronsUpDown aria-hidden className="size-4 shrink-0 opacity-75" />
      </button>
      {open && <Frame title="Your repository" ask={{ mode: "files", only: "api" }} onClose={() => setOpen(false)} onHear={(m) => {
        if (m.type === "md2magic:repo") setRepo(chosenRepo());
        if (m.type !== "md2magic:picked" || typeof m.repo !== "string" || typeof m.path !== "string") return;
        setOpen(false);
        onPick?.();
        go({ place: { from: "github", at: { repo: m.repo, file: m.path, ref: "HEAD" } }, view: "docs" });
      }} />}
    </>
  );
}

/** Saves the draft in that repository. Md2Magic does it, after someone saw there where it goes. */
export function SaveDraft({ onClose }: { onClose: () => void }) {
  const cache = useQueryClient();
  const [what] = useState(draft);
  const saved = useRef<{ repo: string; path: string }>(undefined);
  const close = () => {
    onClose();
    if (!saved.current) return;
    const { repo, path } = saved.current;
    for (const key of ["api", "versions", "past"]) cache.removeQueries({ queryKey: [key] });
    go({ place: { from: "github", at: { repo, file: path, ref: "HEAD" } }, view: "docs" });
  };
  if (!what) return null;
  const own = what.from?.repo === chosenRepo() ? what.from : undefined;
  return <Frame title="Save to GitHub" ask={{ mode: "save", file: { name: what.name, text: what.text, path: own && what.name, base: own?.base } }} onClose={close} onHear={(m) => {
    if (m.type === "md2magic:close") close();
    if (m.type !== "md2magic:saved" || typeof m.repo !== "string" || typeof m.path !== "string") return;
    saved.current = { repo: m.repo, path: m.path };
    keepDraft({ ...what, name: m.path, from: { repo: m.repo, base: what.text } });
  }} />;
}
