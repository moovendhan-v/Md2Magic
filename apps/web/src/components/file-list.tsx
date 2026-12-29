import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { ArrowLeft, EllipsisVertical, FileText, LayoutGrid, List, Plus, Presentation, RefreshCw, Search } from "lucide-react";
import { type ReactNode, useState } from "react";
import { GitHubIcon } from "@/components/brand";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { type FileEntry, filesQuery, productsQuery } from "@/lib/api";
import { Thumbnail, pictureUrl } from "@/components/thumbnail";
import { API, appsFor, DB, IMAGE, infoOf, newUrl, openUrl, PRODUCTS, type ProductId, productInfo, siteUrl, suiteInfo, type SuiteId, VIDEO } from "@/lib/products";
import { remember } from "@/lib/recent";

const PAGE = 48;
const GRID = "grid grid-cols-[repeat(auto-fill,minmax(min(100%,15rem),1fr))] gap-4";

type Starts = Partial<Record<ProductId, string>>;
const kindOf = (f: FileEntry): SuiteId => f.site ?? f.app;
type Look = "grid" | "list";
const LOOK = "md2magic-files";
const savedLook = (): Look => {
  try {
    return localStorage.getItem(LOOK) === "list" ? "list" : "grid";
  } catch {
    return "grid";
  }
};

interface FileProps { user: string; repo: string; file: FileEntry; starts: Starts }

/** Everything else that can be done with a file. */
function FileMenu({ repo, file, starts, page, className }: Omit<FileProps, "user"> & { page?: NonNullable<FileEntry["pictures"]>[number]; className?: string }) {
  const app = infoOf(file);
  const others = appsFor(file.path).filter((p) => file.site ? p.id === "docs" : p.id !== file.app);
  const site = siteUrl(file, repo);
  const picture = file.pictures?.[0];
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" aria-label={`More for ${file.path}`} className={`shrink-0 text-muted-foreground ${className ?? ""}`}><EllipsisVertical /></Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60">
        {picture && starts.slides && <DropdownMenuItem asChild><a href={newUrl(starts.slides, repo, picture.path)}><Presentation /> Use in a new deck</a></DropdownMenuItem>}
        {picture && starts.docs && <DropdownMenuItem asChild><a href={newUrl(starts.docs, repo, picture.path)}><FileText /> Use in a new document</a></DropdownMenuItem>}
        {picture && <DropdownMenuSeparator />}
        {site && <DropdownMenuItem asChild><a href={site}><app.icon /> Open in {app.name}</a></DropdownMenuItem>}
        {site && <DropdownMenuItem asChild><Link to="/file" search={{ repo, file: file.path }}><FileText /> Read the text</Link></DropdownMenuItem>}
        {[...(site ? [] : [productInfo(file.app)!]), ...others].map((p) => starts[p.id] && (
          <DropdownMenuItem key={p.id} asChild>
            <a href={openUrl(starts[p.id]!, repo, file.path) + (p.id === "arch" && page ? `&picture=${encodeURIComponent(page.path.split("/").pop()!)}` : "")}><p.icon /> Open in {p.name}</a>
          </DropdownMenuItem>
        ))}
        <DropdownMenuItem asChild>
          <a href={`https://github.com/${repo}/blob/HEAD/${file.path.split("/").map(encodeURIComponent).join("/")}`} target="_blank" rel="noreferrer"><GitHubIcon /> View on GitHub</a>
        </DropdownMenuItem>
        {others.length > 0 && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuLabel className="text-xs leading-relaxed font-normal text-muted-foreground">
              {file.tagged ? <>The file says <Tag name={app.name} /> itself.</> : <>{app.name} is a guess. Start the file with <Tag name={app.name} /> between two <code className="font-mono">---</code> lines to settle it.</>}
            </DropdownMenuLabel>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/** Opens a file: on a page here, or in the app that shows it. The link covers the whole card. */
export function FileLink({ user, repo, file, className, children }: { user: string; repo: string; file: Pick<FileEntry, "path" | "title" | "app" | "site">; className: string; children: ReactNode }) {
  const site = siteUrl(file, repo);
  const open = () => remember(user, { ...file, repo });
  return site ? <a href={site} onClick={open} className={className} title={`${repo}/${file.path}`}>{children}</a> : <Link to="/file" search={{ repo, file: file.path }} onClick={open} className={className} title={`${repo}/${file.path}`}>{children}</Link>;
}

/** A file as it looks. Of a diagram file with several pages, `picture` is the one to show. */
function FileCard({ user, repo, file, starts, picture }: FileProps & { picture?: NonNullable<FileEntry["pictures"]>[number] }) {
  const app = infoOf(file);
  const name = picture && file.pictures!.length > 1 ? `${file.title}: ${picture.name}` : file.title;
  return (
    <li className="group relative flex flex-col overflow-hidden rounded-xl border bg-card transition-colors focus-within:border-foreground/40 hover:border-foreground/40">
      <Thumbnail repo={repo} file={file} picture={picture} />
      <div className="flex flex-1 items-center gap-2.5 py-2.5 pr-1.5 pl-3">
        <app.icon className={`size-4.5 shrink-0 ${app.color}`} aria-hidden />
        <div className="min-w-0 flex-1">
          <FileLink user={user} repo={repo} file={file} className="block truncate text-sm font-medium outline-none after:absolute after:inset-0 after:rounded-xl focus-visible:after:ring-3 focus-visible:after:ring-ring/60 focus-visible:after:ring-inset">{name}</FileLink>
          <p className="truncate text-xs text-muted-foreground" title={file.path}>{file.path}</p>
        </div>
        <FileMenu repo={repo} file={file} starts={starts} page={picture} className="relative" />
      </div>
      {picture && (starts.slides || starts.docs) && (
        <div className="flex flex-wrap gap-2 px-3 pb-3">
          {starts.slides && <Button variant="outline" size="sm" asChild className="relative"><a href={newUrl(starts.slides, repo, picture.path)} aria-label={`Use ${name} in a new deck`}><Plus /> Deck</a></Button>}
          {starts.docs && <Button variant="outline" size="sm" asChild className="relative"><a href={newUrl(starts.docs, repo, picture.path)} aria-label={`Use ${name} in a new document`}><Plus /> Document</a></Button>}
        </div>
      )}
    </li>
  );
}

function FileRow({ user, repo, file, starts }: FileProps) {
  const app = infoOf(file);
  const picture = file.pictures?.[0];
  const body = (
    <>
      <span className="grid h-9 w-12 shrink-0 place-items-center">
        {picture ? <img src={pictureUrl(repo, picture.sha)} alt="" loading="lazy" className="size-full rounded border bg-white object-contain p-0.5" /> : <span className={`grid size-9 place-items-center rounded-lg ${app.field}`}><app.icon className="size-4.5" aria-hidden /></span>}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate font-medium">{file.title}</span>
        <span className="block truncate text-xs text-muted-foreground">{file.path}</span>
      </span>
      <span className="shrink-0 text-sm text-muted-foreground group-hover:text-foreground max-sm:sr-only">{app.makes}</span>
    </>
  );
  const row = "flex min-w-0 flex-1 items-center gap-3 rounded-lg py-2 pr-2 pl-1.5 sm:gap-4";
  return (
    <li className="group flex items-center rounded-lg hover:bg-accent/60">
      <FileLink user={user} repo={repo} file={file} className={`${row} outline-none focus-visible:ring-3 focus-visible:ring-ring/50`}>{body}</FileLink>
      <FileMenu repo={repo} file={file} starts={starts} className="mr-1" />
    </li>
  );
}

const Tag = ({ name }: { name: string }) => <code className="rounded bg-muted px-1 py-0.5 font-mono whitespace-nowrap text-foreground">app: {name}</code>;

/** What the apps can open in one repository. */
export function FileList({ user, repo, show, children }: { user: string; repo: string; show?: SuiteId; children?: ReactNode }) {
  const list = useQuery(filesQuery(repo));
  const products = useQuery(productsQuery);
  const [query, setQuery] = useState("");
  const [limit, setLimit] = useState(PAGE);
  const [look, setLook] = useState(savedLook);
  const choose = (v: Look) => {
    setLook(v);
    try {
      localStorage.setItem(LOOK, v);
    } catch {} // Then it is only for now.
  };
  const starts = Object.fromEntries((products.data ?? []).filter((p) => p.online).map((p) => [p.id, p.startUrl]));
  const all = list.data?.files ?? [];
  const found = all.filter((f) => (!show || kindOf(f) === show) && `${f.title} ${f.path}`.toLowerCase().includes(query.trim().toLowerCase()));
  const tabs = [{ id: undefined, name: "All", count: all.length }, ...PRODUCTS.map((p) => ({ id: p.id, name: `${p.makes}s`, count: all.filter((f) => kindOf(f) === p.id).length })), ...[DB, API, VIDEO, IMAGE].map((p) => ({ id: p.id, name: `${p.makes}s`, count: all.filter((f) => kindOf(f) === p.id).length })).filter((t) => t.count)];
  const shown = found.slice(0, limit);
  const [owner, name] = repo.split("/");

  return (
    <section aria-labelledby="files" className="min-w-0">
      <div className="mb-4 flex items-center gap-2">
        <Button variant="ghost" size="icon" asChild className="-ml-2 lg:hidden"><Link to="/dashboard" aria-label="All repositories"><ArrowLeft /></Link></Button>
        <h1 id="files" className="min-w-0 flex-1 truncate font-display text-xl font-extrabold tracking-tight sm:text-3xl" title={repo}>
          <span className="font-normal text-muted-foreground max-sm:hidden">{owner} / </span>{name}
        </h1>
        <Button variant="ghost" size="icon" aria-label="Look for changes" title="Look for changes" disabled={list.isFetching} onClick={() => void list.refetch()}>
          <RefreshCw className={list.isFetching ? "animate-spin motion-reduce:animate-none" : ""} />
        </Button>
        <Button variant="ghost" size="icon" asChild><a href={`https://github.com/${repo}`} target="_blank" rel="noreferrer" aria-label="Open the repository on GitHub" title="Open on GitHub"><GitHubIcon /></a></Button>
      </div>

      {children && <div className="mb-7">{children}</div>}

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
        <div role="group" aria-label="Show files as" className="flex rounded-lg border p-0.5">
          {([["grid", "Pictures", LayoutGrid], ["list", "List", List]] as const).map(([v, label, Icon]) => (
            <button key={v} type="button" aria-label={label} title={label} aria-pressed={look === v} onClick={() => choose(v)}
              className={`grid h-7 w-8 place-items-center rounded-md outline-none focus-visible:ring-3 focus-visible:ring-ring/50 ${look === v ? "bg-accent text-foreground" : "text-muted-foreground hover:text-foreground"}`}><Icon className="size-4" aria-hidden /></button>
          ))}
        </div>
      </div>

      {list.isPending && (look === "grid"
        ? <div className={GRID}>{Array.from({ length: 6 }, (_, i) => <div key={i} className="h-54 animate-pulse rounded-xl bg-muted/60 motion-reduce:animate-none" />)}</div>
        : <div className="space-y-1">{Array.from({ length: 5 }, (_, i) => <div key={i} className="h-14 animate-pulse rounded-lg bg-muted/60 motion-reduce:animate-none" />)}</div>)}
      {list.isError && !list.data && (
        <div className="flex flex-col items-center gap-3 rounded-xl border px-4 py-12 text-center text-sm">
          <p>The files could not be loaded: {list.error.message}</p>
          <Button variant="outline" onClick={() => void list.refetch()}>Try again</Button>
        </div>
      )}
      {list.data && !found.length && (
        <div className="rounded-xl border border-dashed px-4 py-14 text-center text-sm text-muted-foreground">
          {all.length && query ? "No file matches." : show ? <><p className="text-base font-medium text-foreground">No {suiteInfo(show)!.make}s here yet</p><p className="mt-1">Make one in {suiteInfo(show)!.name} and save it to {name}.</p></>
            : <><p className="text-base font-medium text-foreground">Nothing to open here yet</p><p className="mt-1">Start something new above and save it to {name}. It shows up here.</p></>}
        </div>
      )}
      {shown.length > 0 && (look === "list"
        ? <ul aria-label="Files" className="rounded-xl border bg-card p-1.5">{shown.map((f) => <FileRow key={f.path} user={user} repo={repo} file={f} starts={starts} />)}</ul>
        : (
          <ul aria-label="Files" className={GRID}>
            {/* Among the diagrams, every page of a file has its own picture. */}
            {shown.flatMap((f) => show === "arch" && f.pictures ? f.pictures.map((p) => <FileCard key={p.path} user={user} repo={repo} file={f} starts={starts} picture={p} />) : <FileCard key={f.path} user={user} repo={repo} file={f} starts={starts} />)}
          </ul>
        ))}
      {found.length > limit && <Button variant="outline" className="mt-4 w-full" onClick={() => setLimit(limit + PAGE)}>Show more ({found.length - limit})</Button>}
      {list.data?.truncated && <p className="mt-2 text-sm text-muted-foreground">This repository is very large, so some files are missing here.</p>}
    </section>
  );
}
