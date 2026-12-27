import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, Copy, Dices, Globe, Link2, Lock, RefreshCw, Share2, X } from "lucide-react";
import { Dialog } from "radix-ui";
import { useState } from "react";
import { Badge } from "@/components/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { endShare, type Share, share, sharesQuery, voiceHomeQuery } from "@/lib/api";
import type { ProductId } from "@/lib/products";
import { ago } from "@/lib/time";

interface What { repo: string; file: string; title: string; app: ProductId }

const linkOf = (id: string) => `${location.origin}/s/${id}`;
/** Easy to read out: no letters that look like others. */
function newPassword() {
  const letters = "abcdefghjkmnpqrstuvwxyz23456789x";
  const all = [...crypto.getRandomValues(new Uint8Array(12))].map((n) => letters[n % 32]).join("");
  return all.replace(/(.{4})(?=.)/g, "$1-");
}
const until = (ms: number) => new Date(ms).toLocaleDateString(undefined, { dateStyle: "medium" });

export function ShareButton(what: What) {
  return (
    <Dialog.Root>
      <Dialog.Trigger asChild><Button variant="outline"><Share2 /> Share</Button></Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/60 data-[state=open]:animate-in data-[state=open]:fade-in-0 motion-reduce:animate-none" />
        <Dialog.Content aria-describedby={undefined} className="fixed top-1/2 left-1/2 z-50 max-h-[90dvh] w-[calc(100%-2rem)] max-w-lg -translate-1/2 overflow-y-auto rounded-2xl border bg-popover p-5 text-popover-foreground shadow-2xl outline-none sm:p-6">
          <div className="flex items-start justify-between gap-4">
            <Dialog.Title className="min-w-0 font-display text-xl font-bold tracking-tight text-balance">Share “{what.title}”</Dialog.Title>
            <Dialog.Close asChild><Button variant="ghost" size="icon" aria-label="Close" className="-mt-0.5 -mr-1.5"><X /></Button></Dialog.Close>
          </div>
          <Panel {...what} />
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function Panel(what: What) {
  const client = useQueryClient();
  const shares = useQuery(sharesQuery);
  const mine = shares.data?.find((s) => s.repo === what.repo && s.file === what.file);
  const home = useQuery(voiceHomeQuery(what.repo, what.file));
  const others = shares.data?.filter((s) => s !== mine) ?? [];
  /** Only known here and now: the server keeps no password that could be read. */
  const [password, setPassword] = useState("");
  const [changing, setChanging] = useState(false);
  const put = (s: Share) => client.setQueryData(sharesQuery.queryKey, (all = []) => [s, ...all.filter((o) => o.id !== s.id)]);
  const save = useMutation({
    mutationFn: (set: { password?: string | null; days?: number | null }) => share({ ...what, ...set }),
    onSuccess: (s, set) => {
      put(s);
      if (set.password !== undefined) setPassword(set.password ?? "");
      setChanging(false);
    },
  });
  const failed = save.error && <p role="alert" className="text-sm text-destructive">{save.error.message}</p>;

  if (shares.isPending) return <div className="mt-4 h-40 animate-pulse rounded-xl bg-muted motion-reduce:animate-none" />;
  if (shares.isError) return <p role="alert" className="mt-4 text-sm text-destructive">Your links could not be loaded: {shares.error.message}</p>;
  return (
    <div className="mt-2 space-y-5">
      <p className="text-sm text-muted-foreground">People with the link can read the file, take the tour and present its diagrams and slides. They need no login and can't change anything.</p>
      {mine && !changing ? (
        <>
          <div className="space-y-2">
            <div className="flex gap-2">
              <Input readOnly aria-label="Link" value={linkOf(mine.id)} onFocus={(e) => e.target.select()} className="h-9 font-mono text-xs" />
              <CopyButton text={linkOf(mine.id)}>Copy link</CopyButton>
            </div>
            {password && (
              <div className="flex gap-2">
                <Input readOnly aria-label="Password" value={password} onFocus={(e) => e.target.select()} className="h-9 font-mono text-xs" />
                <CopyButton text={`${linkOf(mine.id)}\nPassword: ${password}`}>Copy both</CopyButton>
              </div>
            )}
            {password && <p className="text-xs text-muted-foreground">Keep the password now. It can't be shown again, only changed.</p>}
          </div>
          <dl className="grid grid-cols-[auto_1fr] items-center gap-x-4 gap-y-2 border-y py-4 text-sm">
            <dt className="text-muted-foreground">Who</dt>
            <dd className="flex items-center gap-1.5">{mine.password ? <><Lock className="size-3.5" aria-hidden /> People with the password</> : <><Globe className="size-3.5" aria-hidden /> Everyone with the link</>}</dd>
            <dt className="text-muted-foreground">Ends</dt>
            <dd>{mine.expires ? until(mine.expires) : "When you stop sharing"}</dd>
            <dt className="text-muted-foreground">Shows</dt>
            <dd className="flex flex-wrap items-center gap-x-3 gap-y-1">The file as it was {ago(new Date(mine.updated).toISOString())} <Button variant="outline" size="sm" disabled={save.isPending} onClick={() => save.mutate({})}><RefreshCw className={save.isPending ? "animate-spin motion-reduce:animate-none" : ""} /> Update</Button></dd>
          </dl>
          {failed}
          <div className="flex flex-wrap justify-between gap-2">
            <Button variant="outline" onClick={() => { save.reset(); setChanging(true); }}>Change password or end date</Button>
            <EndButton id={mine.id} onEnded={() => setPassword("")} />
          </div>
        </>
      ) : (
        <Settings key={mine?.id} was={mine} busy={save.isPending} failed={failed} onSave={save.mutate} onCancel={mine && (() => setChanging(false))} />
      )}
      {home.data?.public && (
        <details className="border-t pt-4">
          <summary className="mb-3 w-fit cursor-pointer rounded text-sm text-muted-foreground outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50">A badge for your README</summary>
          <Badge at={{ repo: what.repo, file: what.file, ref: "HEAD" }} />
        </details>
      )}
      {others.length > 0 && (
        <details className="border-t pt-4">
          <summary className="w-fit cursor-pointer rounded text-sm text-muted-foreground outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50">Your other links ({others.length})</summary>
          <ul className="mt-2 divide-y">
            {others.map((s) => (
              <li key={s.id} className="flex items-center gap-2 py-2.5">
                <span className="min-w-0 flex-1"><a href={linkOf(s.id)} target="_blank" rel="noreferrer" className="block truncate text-sm font-medium hover:underline">{s.title}</a><span className="block truncate text-xs text-muted-foreground">{s.repo} · {s.password ? "password" : "open to everyone with the link"}</span></span>
                <EndButton id={s.id} />
              </li>
            ))}
          </ul>
        </details>
      )}
    </div>
  );
}

function Settings({ was, busy, failed, onSave, onCancel }: { was?: Share; busy: boolean; failed: React.ReactNode; onSave(set: { password: string | null; days: number | null }): void; onCancel?(): void }) {
  const [locked, setLocked] = useState(was ? was.password : true);
  const [password, setPassword] = useState(newPassword);
  const [days, setDays] = useState("");
  return (
    <form className="space-y-5" onSubmit={(e) => { e.preventDefault(); onSave({ password: locked ? password : null, days: days ? Number(days) : null }); }}>
      <fieldset className="grid gap-2 sm:grid-cols-2">
        <legend className="mb-2 text-sm font-medium">Who can open it</legend>
        {([[true, "With a password", Lock], [false, "Everyone with the link", Globe]] as const).map(([v, name, Icon]) => (
          <label key={name} className="flex cursor-pointer items-center gap-2 rounded-lg border p-3 text-sm font-medium text-muted-foreground has-checked:border-ring has-checked:bg-accent has-checked:text-foreground has-focus-visible:ring-3 has-focus-visible:ring-ring/50">
            <input type="radio" name="who" className="sr-only" checked={locked === v} onChange={() => setLocked(v)} /> <Icon className="size-4" aria-hidden /> {name}
          </label>
        ))}
      </fieldset>
      {locked && (
        <div>
          <label htmlFor="share-password" className="text-sm font-medium">{was?.password ? "New password" : "Password"}</label>
          <div className="mt-2 flex gap-2">
            <Input id="share-password" required minLength={8} maxLength={200} autoComplete="off" spellCheck={false} value={password} onChange={(e) => setPassword(e.target.value)} className="h-9 font-mono" />
            <Button type="button" variant="outline" size="icon-lg" aria-label="Another password" title="Another password" onClick={() => setPassword(newPassword())}><Dices /></Button>
          </div>
          <p className="mt-1.5 text-xs text-muted-foreground">Take this one or type your own, with at least 8 characters.</p>
        </div>
      )}
      <div className="flex items-center justify-between gap-4">
        <label htmlFor="share-days" className="text-sm font-medium">The link ends</label>
        <select id="share-days" value={days} onChange={(e) => setDays(e.target.value)} className="h-9 rounded-lg border border-input bg-background px-2.5 text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
          <option value="">When I stop sharing</option>
          <option value="1">In one day</option>
          <option value="7">In a week</option>
          <option value="30">In 30 days</option>
          <option value="90">In 90 days</option>
        </select>
      </div>
      {failed}
      <div className="flex justify-end gap-2">
        {onCancel && <Button type="button" variant="ghost" size="lg" onClick={onCancel}>Cancel</Button>}
        <Button type="submit" size="lg" className="px-4" disabled={busy}><Link2 /> {busy ? "One moment" : was ? "Save" : "Create link"}</Button>
      </div>
    </form>
  );
}

function CopyButton({ text, children }: { text: string; children: string }) {
  const [state, setState] = useState<"" | "Copied" | "Not copied">("");
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setState("Copied");
    } catch {
      setState("Not copied");
    }
    setTimeout(() => setState(""), 2000);
  };
  return <Button size="lg" variant="outline" className="w-28 shrink-0" onClick={() => void copy()}>{state === "Copied" ? <Check /> : <Copy />} <span aria-live="polite">{state || children}</span></Button>;
}

/** Asks once more, since the link can't be brought back. */
function EndButton({ id, onEnded }: { id: string; onEnded?(): void }) {
  const client = useQueryClient();
  const [sure, setSure] = useState(false);
  const end = useMutation({
    mutationFn: () => endShare(id),
    onSuccess: () => {
      onEnded?.();
      client.setQueryData(sharesQuery.queryKey, (all = []) => all.filter((s) => s.id !== id));
    },
  });
  return <Button variant={sure ? "destructive" : "ghost"} className={sure ? "" : "text-muted-foreground"} disabled={end.isPending} onBlur={() => setSure(false)} onClick={() => (sure ? end.mutate() : setSure(true))}><span aria-live="polite">{end.isError ? "Didn't work. Try again" : sure ? "Really stop?" : "Stop sharing"}</span></Button>;
}
