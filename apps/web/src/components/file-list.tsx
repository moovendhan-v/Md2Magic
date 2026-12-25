import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { ArrowLeft, EllipsisVertical, Presentation, FileText, RefreshCw, Search } from "lucide-react";
import { useState } from "react";
import { GitHubIcon } from "@/components/brand";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { type FileEntry, filesQuery, productsQuery } from "@/lib/api";
import { appsFor, newUrl, openUrl, PRODUCTS, type ProductId, productInfo } from "@/lib/products";

const PAGE = 50;

type Starts = Partial<Record<ProductId, string>>;
const pictureUrl = (repo: string, sha: string) => `/api/repos/${repo}/pictures/${sha}`;

/** One page of a diagram file: a look at it, and the ways to use it. */
function DiagramCard({ repo, file, picture, starts }: { repo: string; file: FileEntry; picture: NonNullable<FileEntry["pictures"]>[number]; starts: Starts }) {
  const several = file.pictures!.length > 1;
  const name = several ? `${file.title}: ${picture.name}` : file.title;
  const open = starts.arch && `${openUrl(starts.arch, repo, file.path)}&picture=${encodeURIComponent(picture.path.split("/").pop()!)}`;
  const look = <img src={pictureUrl(repo, picture.sha)} alt="" loading="lazy" className="size-full object-contain" />;
  return (
    <li className="flex flex-col overflow-hidden rounded-lg border">
      {open ? (
        <a href={open} aria-label={`Open ${name} in md2arch`} className="block h-44 bg-white p-3 outline-none focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset">{look}</a>
      ) : <div className="h-44 bg-white p-3">{look}</div>}
      <div className="flex flex-1 flex-col gap-3 border-t p-3">
        <div className="min-w-0">
          <p className="truncate font-medium" title={name}>{name}</p>
          <p className="truncate text-xs text-muted-foreground" title={file.path}>{file.path}</p>
        </div>
        <div className="mt-auto flex flex-wrap gap-2">
          {starts.slides && <Button variant="outline" size="sm" asChild><a href={newUrl(starts.slides, repo, picture.path)} aria-label={`Use ${name} in a new deck`}><Presentation /> New deck</a></Button>}
          {starts.docs && <Button variant="outline" size="sm" asChild><a href={newUrl(starts.docs, repo, picture.path)} aria-label={`Use ${name} in a new document`}><FileText /> New document</a></Button>}
        </div>
      </div>
    </li>
  );
}

function FileRow({ repo, file, starts }: { repo: string; file: FileEntry; starts: Starts }) {
  const app = productInfo(file.app)!;
  const start = starts[file.app];
  const others = appsFor(file.path).filter((p) => p.id !== file.app);
  const picture = file.pictures?.[0];
  const body = (
    <>
      <span className="grid h-9 w-12 shrink-0 place-items-center">
        {picture ? <img src={pictureUrl(repo, picture.sha)} alt="" loading="lazy" className="size-full rounded border bg-white object-contain p-0.5" /> : <app.icon className={`size-5 ${app.color}`} aria-hidden />}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate font-medium">{file.title}</span>
        <span className="block truncate text-xs text-muted-foreground">{file.path}</span>
      </span>
      <span className="shrink-0 text-sm text-muted-foreground group-hover:text-foreground max-sm:sr-only">{start ? `Open in ${app.name}` : app.name}</span>
    </>
  );
  const row = "flex min-w-0 flex-1 items-center gap-3 rounded-lg py-2 pr-2 pl-1.5 sm:gap-4";
  return (
    <li className="group flex items-center rounded-lg hover:bg-accent/60">
      {start ? <a href={openUrl(start, repo, file.path)} className={`${row} outline-none focus-visible:ring-3 focus-visible:ring-ring/50`}>{body}</a> : <div className={row}>{body}</div>}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" aria-label={`More for ${file.path}`} className="mr-1 shrink-0 text-muted-foreground"><EllipsisVertical /></Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-60">
          {picture && starts.slides && <DropdownMenuItem asChild><a href={newUrl(starts.slides, repo, picture.path)}><Presentation /> Use in a new deck</a></DropdownMenuItem>}
          {picture && starts.docs && <DropdownMenuItem asChild><a href={newUrl(starts.docs, repo, picture.path)}><FileText /> Use in a new document</a></DropdownMenuItem>}
          {picture && <DropdownMenuSeparator />}
          {others.map((p) => starts[p.id] && (
            <DropdownMenuItem key={p.id} asChild>
              <a href={openUrl(starts[p.id]!, repo, file.path)}><p.icon /> Open in {p.name}</a>
            </DropdownMenuItem>
          ))}
          <DropdownMenuItem asChild>
            <a href={`https://github.com/${repo}/blob/HEAD/${file.path.split("/").map(encodeURIComponent).join("/")}`} target="_blank" rel="noreferrer"><GitHubIcon /> View on GitHub</a>
          </DropdownMenuItem>
          {others.length > 0 && (
            <>
              <DropdownMenuSeparator />
              <DropdownMenuLabel className="text-xs leading-relaxed font-normal text-muted-foreground">
                {file.tagged ? <>The file says <Tag app={file.app} /> itself.</> : <>{app.name} is a guess. Start the file with <Tag app={file.app} /> between two <code className="font-mono">---</code> lines to settle it.</>}
              </DropdownMenuLabel>
            </>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    </li>
  );
}

const Tag = ({ app }: { app: ProductId }) => <code className="rounded bg-muted px-1 py-0.5 font-mono whitespace-nowrap text-foreground">app: {productInfo(app)!.name}</code>;

/** What the apps can open in one repository. */
export function FileList({ repo, show }: { repo: string; show?: ProductId }) {
  const list = useQuery(filesQuery(repo));
  const products = useQuery(productsQuery);
  const [query, setQuery] = useState("");
  const [limit, setLimit] = useState(PAGE);
  const starts = Object.fromEntries((products.data ?? []).filter((p) => p.online).map((p) => [p.id, p.startUrl]));
  const all = list.data?.files ?? [];
  const found = all.filter((f) => (!show || f.app === show) && `${f.title} ${f.path}`.toLowerCase().includes(query.trim().toLowerCase()));
  const tabs = [{ id: undefined, name: "All", count: all.length }, ...PRODUCTS.map((p) => ({ id: p.id, name: `${p.makes}s`, count: all.filter((f) => f.app === p.id).length }))];
  // With pictures, diagrams are easier to tell apart by those.
  const rows = found.slice(0, limit).filter((f) => show !== "arch" || !f.pictures);
  const [owner, name] = repo.split("/");

  return (
    <section aria-labelledby="files" className="min-w-0">
      <div className="mb-4 flex items-center gap-2">
        <Button variant="ghost" size="icon" asChild className="-ml-2 lg:hidden"><Link to="/dashboard" aria-label="All repositories"><ArrowLeft /></Link></Button>
        <h1 id="files" className="min-w-0 flex-1 truncate font-display text-2xl font-bold tracking-tight" title={repo}>
          <span className="font-normal text-muted-foreground max-sm:hidden">{owner} / </span>{name}
        </h1>
        <Button variant="ghost" size="icon" aria-label="Look for changes" title="Look for changes" disabled={list.isFetching} onClick={() => void list.refetch()}>
          <RefreshCw className={list.isFetching ? "animate-spin motion-reduce:animate-none" : ""} />
        </Button>
        <Button variant="ghost" size="icon" asChild><a href={`https://github.com/${repo}`} target="_blank" rel="noreferrer" aria-label="Open the repository on GitHub" title="Open on GitHub"><GitHubIcon /></a></Button>
      </div>

      <div className="mb-3 flex flex-wrap items-center gap-3">
        <nav aria-label="Kind of file" className="-mx-1 flex max-w-full gap-1 overflow-x-auto px-1 py-1">
          {tabs.map((t) => (
            <Link key={t.name} to="/dashboard" search={{ repo, show: t.id }} replace resetScroll={false} aria-current={t.id === show || undefined}
              className={`flex h-8 shrink-0 items-center gap-1.5 rounded-full border px-3 text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50 ${t.id === show ? "border-transparent bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}>
              {t.name} {list.data && <span className="tabular-nums opacity-60">{t.count}</span>}
            </Link>
          ))}
        </nav>
        <div className="relative min-w-40 flex-1 sm:max-w-64 lg:ml-auto">
          <Search className="pointer-events-none absolute top-2 left-2.5 size-4 text-muted-foreground" aria-hidden />
          <Input type="search" aria-label="Search files" placeholder="Find a file" className="h-8 pl-8" value={query} onChange={(e) => setQuery(e.target.value)} />
        </div>
      </div>

      <div className="rounded-xl border bg-card p-1.5">
        {list.isPending && Array.from({ length: 5 }, (_, i) => <div key={i} className="mb-1 h-14 animate-pulse rounded-lg bg-muted/60 last:mb-0 motion-reduce:animate-none" />)}
        {list.isError && !list.data && (
          <div className="flex flex-col items-center gap-3 px-4 py-12 text-center text-sm">
            <p>The files could not be loaded: {list.error.message}</p>
            <Button variant="outline" onClick={() => void list.refetch()}>Try again</Button>
          </div>
        )}
        {list.data && !found.length && (
          <div className="px-4 py-12 text-center text-sm text-muted-foreground">
            {all.length && query ? "No file matches." : show ? <><p className="font-medium text-foreground">No {productInfo(show)!.make}s here yet</p><p className="mt-1">Make one in {productInfo(show)!.name} and save it to {name}.</p></>
              : <><p className="font-medium text-foreground">Nothing to open here yet</p><p className="mt-1">Start something new above and save it to {name}. It shows up here.</p></>}
          </div>
        )}
        {show === "arch" && found.some((f) => f.pictures) && (
          <ul aria-label="Diagrams" className="grid gap-3 p-1.5 sm:grid-cols-2 xl:grid-cols-3">
            {found.slice(0, limit).flatMap((f) => (f.pictures ?? []).map((p) => <DiagramCard key={p.path} repo={repo} file={f} picture={p} starts={starts} />))}
          </ul>
        )}
        {rows.length > 0 && <ul>{rows.map((f) => <FileRow key={f.path} repo={repo} file={f} starts={starts} />)}</ul>}
        {found.length > limit && <Button variant="ghost" className="mt-1 w-full" onClick={() => setLimit(limit + PAGE)}>Show more ({found.length - limit})</Button>}
      </div>
      {list.data?.truncated && <p className="mt-2 text-sm text-muted-foreground">This repository is very large, so some files are missing here.</p>}
    </section>
  );
}
