import { ArrowRight, FileUp } from "lucide-react";
import { type FormEvent, useRef, useState } from "react";
import { Button } from "@md2magic/ui/button";
import { Input } from "@/components/ui/input";
import { go, isOpen } from "@/lib/address";
import { filesOf, fromLink } from "@/lib/github";
import { FILES, kindOf } from "@/lib/source";
import { keepDraft } from "@/lib/use-api";

export async function openFile(file: File): Promise<string | undefined> {
  if (!FILES.test(file.name)) return "Choose a .yaml, .json or .md file.";
  if (file.size > 20_000_000) return "This file is too large to show.";
  keepDraft({ name: file.name, kind: kindOf(file.name), text: await file.text() });
  go({ place: { from: "draft" }, view: "docs" });
}

/** There from the start, so that Open shows something at once. A click selects it, to paste over it. */
const FIRST = "https://github.com/moovendhan-v/Md2Magic/blob/main/apps/md2api/examples/parcels.yaml";

export function OpenLink() {
  const [link, setLink] = useState(FIRST);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();
  const [choose, setChoose] = useState<{ repo: string; ref: string; files: string[] }>();
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError(undefined);
    setChoose(undefined);
    const at = fromLink(link);
    if (!at) {
      const url = link.trim();
      if (isOpen(url) && !/^https?:\/\/(www\.)?github\.com\//i.test(url)) return go({ place: { from: "url", url }, view: "docs" });
      return setError("Paste the address of an OpenAPI or Swagger file, or of a repository on GitHub.");
    }
    if (at.file) return go({ place: { from: "github", at: { ...at, file: at.file } }, view: "docs" });
    setBusy(true);
    try {
      const files = await filesOf(at.repo, at.ref);
      if (!files.length) setError("No openapi or swagger file was found in this repository. Paste the address of the file itself.");
      else if (files.length === 1) go({ place: { from: "github", at: { ...at, file: files[0] } }, view: "docs" });
      else setChoose({ ...at, files });
    } catch (x) { setError((x as Error).message); }
    setBusy(false);
  };
  return (
    <div>
      <form onSubmit={(e) => void submit(e)} className="flex gap-2">
        <Input value={link} onChange={(e) => setLink(e.target.value)} onFocus={(e) => e.target.select()} aria-label="A file or a repository on GitHub, or the address of a file" placeholder="github.com/you/project, or https://…/openapi.json" className="h-11 px-3.5" aria-invalid={!!error} />
        <Button type="submit" disabled={busy || !link.trim()} className="h-11 px-4">{busy ? "Looking…" : "Open"} <ArrowRight /></Button>
      </form>
      {error && <p role="alert" className="mt-2 text-sm text-destructive">{error}</p>}
      {choose && <ul aria-label="Choose a file" className="mt-3 max-h-60 divide-y overflow-y-auto rounded-xl border text-sm">{choose.files.map((f) => <li key={f}><button type="button" className="w-full truncate px-3.5 py-2.5 text-left hover:bg-muted" onClick={() => go({ place: { from: "github", at: { repo: choose.repo, ref: choose.ref, file: f } }, view: "docs" })}>{f}</button></li>)}</ul>}
    </div>
  );
}
export function OpenFile() {
  const input = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string>();
  return (
    <>
      <input ref={input} type="file" accept=".yaml,.yml,.json,.md,.markdown" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) void openFile(f).then(setError); e.target.value = ""; }} />
      <Button variant="outline" className="h-11 px-4" onClick={() => input.current?.click()}><FileUp /> Open a file</Button>
      {error && <p role="alert" className="basis-full text-sm text-destructive">{error}</p>}
    </>
  );
}
