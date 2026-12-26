import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useParams } from "@tanstack/react-router";
import { ArrowRight, Eye, EyeOff, Lock } from "lucide-react";
import { useRef, useState } from "react";
import { Logo } from "@/components/brand";
import { Reader, SaveFile } from "@/components/reader";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ApiError, openShared, type Shared, sharedQuery, sharedVoice } from "@/lib/api";
import { ago } from "@/lib/time";

const Header = () => (
  <header className="flex h-14 shrink-0 items-center gap-1 border-b px-3 sm:px-4">
    <Logo short />
    <span className="ml-2 text-sm text-muted-foreground">Shared file</span>
    <span className="flex-1" />
    <ThemeToggle />
    <Button variant="outline" className="ml-1 max-sm:hidden" asChild><Link to="/">What is Md2Magic? <ArrowRight /></Link></Button>
  </header>
);

/** A file behind a link, for anyone who has it. Nothing can be changed here. */
export function SharedPage() {
  const { id } = useParams({ from: "/s/$id" });
  const shared = useQuery(sharedQuery(id));
  if (shared.data && !shared.data.locked) return <SharedFile id={id} file={shared.data} />;
  const gone = shared.error instanceof ApiError && shared.error.status === 404;
  return (
    <div className="flex min-h-dvh flex-col">
      <Header />
      <main className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center gap-4 px-5 pb-20">
        {shared.data ? <Unlock id={id} /> : shared.isError ? (
          <>
            <h1 className="font-display text-2xl font-bold tracking-tight">{gone ? "This link does not work any more" : "The file could not be loaded"}</h1>
            <p className="text-muted-foreground">{gone ? "It has ended, or it was not copied completely. Ask the person who sent it for a new one." : shared.error.message}</p>
            {!gone && <Button className="self-start" onClick={() => void shared.refetch()}>Try again</Button>}
          </>
        ) : <div role="status" aria-label="Loading" className="h-40 animate-pulse rounded-2xl bg-muted motion-reduce:animate-none" />}
      </main>
    </div>
  );
}

function Unlock({ id }: { id: string }) {
  const client = useQueryClient();
  const [password, setPassword] = useState("");
  const [seen, setSeen] = useState(false);
  const field = useRef<HTMLInputElement>(null);
  const open = useMutation({
    mutationFn: () => openShared(id, password.trim()),
    onSuccess: (file) => client.setQueryData(sharedQuery(id).queryKey, file),
    onError: () => field.current?.select(),
  });
  return (
    <form className="flex flex-col gap-4" onSubmit={(e) => { e.preventDefault(); open.mutate(); }}>
      <Lock className="size-8" strokeWidth={1.5} aria-hidden />
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight">This file has a password</h1>
        <p className="mt-1.5 text-muted-foreground">Enter the one you got with the link.</p>
      </div>
      <div className="relative">
        <Input ref={field} autoFocus required type={seen ? "text" : "password"} aria-label="Password" aria-invalid={open.isError} aria-describedby="wrong" autoComplete="off" spellCheck={false} value={password} onChange={(e) => { setPassword(e.target.value); if (open.isError) open.reset(); }} className="h-11 pr-11" />
        <Button type="button" variant="ghost" size="icon" className="absolute top-1.5 right-1.5 text-muted-foreground" aria-label={seen ? "Hide the password" : "Show the password"} onClick={() => setSeen(!seen)}>{seen ? <EyeOff /> : <Eye />}</Button>
      </div>
      <p id="wrong" role="alert" className="text-sm text-destructive empty:hidden">{open.error?.message}</p>
      <Button type="submit" className="h-11" disabled={open.isPending || !password.trim()}>{open.isPending ? "Opening" : "Open the file"}</Button>
    </form>
  );
}

const day = (ms: number) => new Date(ms).toLocaleDateString(undefined, { dateStyle: "medium" });

function SharedFile({ id, file }: { id: string; file: Extract<Shared, { text: string }> }) {
  return (
    <Reader file={file} header={<Header />} titled voice={file.until ? undefined : () => sharedVoice(id)}
      note={file.until ? <>Written with an AI tool, so check what matters. This page is deleted on {day(file.until)}.</> : <>As it was {ago(new Date(file.updated).toISOString())}</>}
      // Someone's own page, to be kept after that day.
      actions={file.until && <SaveFile text={file.text} title={file.title} />} />
  );
}
