import { useQuery } from "@tanstack/react-query";
import { LogIn, RefreshCw } from "lucide-react";
import { type ReactNode, useEffect, useMemo, useState } from "react";
import { BadgeButton } from "@/components/badge";
import { GitHubIcon } from "@/components/brand";
import { FileAt } from "@/components/document-text";
import { type Read, useLanguages } from "@/components/languages";
import { Reader } from "@/components/reader";
import { Button } from "@/components/ui/button";
import { appOf } from "@/lib/canvas";
import { blobUrl, fromAddress, NotThere, type OnGitHub, pictureOf, textOnGitHub, viewUrl, voiceOnGitHub } from "@/lib/on-github";
import { mainOf } from "@/lib/languages";
import { hashOf, unpack } from "@/lib/voice-file";

const isCommit = (ref: string) => /^[\da-f]{40}$/.test(ref);

const textQuery = ({ repo, ref, file }: OnGitHub) => ({ queryKey: ["on-github", repo, ref, file], queryFn: () => textOnGitHub({ repo, ref, file }), retry: (n: number, err: Error) => n < 2 && !(err instanceof NotThere) });

/** What the address asks for, also after another language was chosen or the browser went back. */
function useAddress(first: OnGitHub): [OnGitHub, (to: OnGitHub) => void] {
  const [at, setAt] = useState(first);
  useEffect(() => {
    // A link to a topic is no other file.
    const back = () => setAt((old) => { const now = fromAddress(location.search); return now && viewUrl(now) !== viewUrl(old) ? now : old; });
    addEventListener("popstate", back);
    return () => removeEventListener("popstate", back);
  }, []);
  return [at, (to) => {
    history.pushState(null, "", `/view?${viewUrl(to).split("?")[1]}`);
    setAt(to);
  }];
}

/** A file of a public repository, for everyone. With `base`, it shows what a pull request changed. */
export function OnGitHubPage({ at: first, invite, header }: { at: OnGitHub; invite: boolean; header: ReactNode }) {
  const [asked, open] = useAddress(first);
  const useText = (path?: string): Read => {
    const { data, error } = useQuery({ ...textQuery({ ...asked, file: path ?? "" }), enabled: !!path });
    return { text: data, error };
  };
  const languages = useLanguages(asked.file, asked.lang, useText, (file, lang) => open({ ...asked, file, lang }));
  const text = useQuery(textQuery(asked));
  const shown = languages?.path ?? asked.file;
  const { repo, ref, base } = asked;
  const at = useMemo<OnGitHub>(() => ({ repo, ref, base, file: shown }), [repo, ref, base, shown]);
  // Not there means that all of it is new.
  const before = useQuery({ queryKey: ["on-github", at, "base"], queryFn: () => textOnGitHub({ ...at, ref: at.base! }).catch((err: unknown) => { if (err instanceof NotThere) return ""; throw err; }), enabled: !!at.base });
  const md = languages?.text;
  const file = useMemo(() => (md === undefined ? null : { text: md, app: appOf(md, at.file), file: at.file } as const), [md, at.file]);
  // Links and pictures beside the file. What it links to opens the same way, and in the same language.
  const { lang } = asked;
  const around = useMemo(() => ({ repo: at.repo, file: at.file, open: (path: string) => viewUrl({ ...at, file: path, base: undefined, lang: lang && !mainOf(path, lang) ? lang : undefined }), picture: (src: string) => pictureOf(src, at) }), [at, lang]);
  if (file && languages) {
    return (
      <FileAt value={around}>
        <Reader titled languages={languages} invite={invite} file={file} was={before.data} header={header} voice={async () => voiceOnGitHub(at, await hashOf(file.text), (v) => unpack(v)?.hash)}
          note={<a href={blobUrl(at)} target="_blank" rel="noreferrer" className="inline-flex max-w-full items-center gap-1.5 hover:text-foreground"><span className="shrink-0 [&_svg]:size-3.5"><GitHubIcon /></span><span className="truncate">{at.repo}/{at.file}{at.ref !== "HEAD" && ` at ${isCommit(at.ref) ? at.ref.slice(0, 7) : at.ref}`}</span></a>}
          actions={!at.base && <BadgeButton at={{ ...asked, ref: isCommit(at.ref) ? "HEAD" : at.ref }} />} />
      </FileAt>
    );
  }
  const gone = text.error instanceof NotThere;
  return (
    <div className="flex min-h-dvh flex-col">
      {header}
      {text.isError ? (
        <main className="mx-auto flex w-full max-w-lg flex-1 flex-col justify-center gap-4 px-5 pb-20">
          <h1 className="font-display text-2xl font-bold tracking-tight text-balance">{gone ? "This file can't be seen without a login" : "The file could not be loaded"}</h1>
          <p className="text-muted-foreground">{gone ? <><span className="font-medium break-all text-foreground">{at.repo}/{at.file}</span> is in a private repository, or it was moved or deleted. If you may see the repository, sign in to open it.</> : text.error.message}</p>
          <div className="flex flex-wrap gap-2">
            {gone && <Button size="lg" className="px-4" asChild><a href={`/file?${new URLSearchParams({ repo: at.repo, file: at.file, ...(isCommit(at.ref) && { version: at.ref }) })}`}><LogIn /> Sign in with GitHub</a></Button>}
            <Button size="lg" variant="outline" className="px-4" onClick={() => void text.refetch()}><RefreshCw /> Try again</Button>
          </div>
        </main>
      ) : <div role="status" aria-label="Loading" className="m-6 h-56 animate-pulse rounded-2xl bg-muted motion-reduce:animate-none" />}
    </div>
  );
}
