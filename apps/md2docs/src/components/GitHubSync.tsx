//@ts-nocheck
/* GitHub on the website, laid out like md2slides: repositories in a left
   sidebar, Commit at the top, branch and sync along the bottom. Hidden until
   the server has a GitHub app; VS Code has its own Git. */
import { useEffect, useMemo, useState } from "react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { useOpen } from "@/components/Opener";
import { useLibrary } from "@/store/useLibrary";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import DiagramPicker from "@/components/DiagramPicker";
import { useDocStore } from "@/store/useDocStore";
import { sharedRepo } from "@/lib/sharedRepo";
import { useGitStore, keyOf, splitKey, isChanged, isNew, changedKeys } from "@/store/useGitStore";
import { TEMPLATE_FILE } from "@/lib/templateFile";
import { diffLines } from "@/lib/diff";
import {
  Github, Plus, LogOut, BookMarked, ChevronRight, ChevronDown, Folder, FileText,
  Lock, Files, History, GitBranch, GitCommitHorizontal, CheckCircle2, RefreshCw, Undo2, ExternalLink,
} from "lucide-react";

const isMarkdown = (p) => /\.(md|markdown)$/i.test(p);
const signIn = () => window.location.assign("/api/auth/github/login");

/* ["docs/a.md", "b.md"] → folders first, then files */
function buildTree(paths) {
  const root = [];
  for (const path of paths) {
    let level = root;
    const parts = path.split("/");
    parts.forEach((name, i) => {
      const folder = i < parts.length - 1;
      let node = level.find((n) => n.name === name && Boolean(n.children) === folder);
      if (!node) level.push((node = { name, path: parts.slice(0, i + 1).join("/"), children: folder ? [] : null }));
      level = node.children;
    });
  }
  const sort = (nodes) => nodes.sort((a, b) => Boolean(b.children) - Boolean(a.children) || a.name.localeCompare(b.name))
    .map((n) => (n.children ? { ...n, children: sort(n.children) } : n));
  return sort(root);
}

function Row({ depth, active, dirty, onClick, title, children }) {
  return (
    <button type="button" title={title} onClick={onClick} style={{ paddingLeft: 8 + depth * 16 }}
      className={`flex h-[34px] w-full items-center gap-2 rounded-lg pr-2 text-left text-sm text-muted-foreground hover:bg-muted hover:text-foreground ${active ? "bg-muted font-medium text-foreground" : ""}`}>
      {children}
      {dirty && <span className="ml-auto h-1.5 w-1.5 shrink-0 rounded-full bg-primary" title="Not committed" />}
    </button>
  );
}

/* A folder or repository row with "open everything here as one document". */
function CombineRow({ repo, folder, label, children }) {
  const openFolder = useOpen().folder;
  const title = `Combine all of ${label} into one document`;
  return (
    <div className="group flex items-center">
      <div className="min-w-0 flex-1">{children}</div>
      <button type="button" title={title} aria-label={title} onClick={() => openFolder(repo, folder)}
        className="shrink-0 rounded-md p-1.5 text-muted-foreground opacity-0 hover:bg-muted hover:text-foreground focus:opacity-100 group-hover:opacity-100 [@media(hover:none)]:opacity-100">
        <Files className="h-3 w-3" />
      </button>
    </div>
  );
}

function Nodes({ repo, nodes, depth }) {
  const { expanded, files, activeKey, toggle } = useGitStore();
  const { file: openFile } = useOpen();
  return nodes.map((n) => {
    const key = keyOf(repo, n.path);
    if (n.children) {
      return (
        <div key={key}>
          <CombineRow repo={repo} folder={n.path} label={n.name}>
            <Row depth={depth} onClick={() => toggle(key)} title={n.path} dirty={changedKeys(files).some((k) => k.startsWith(`${key}/`))}>
              {expanded[key] ? <ChevronDown className="h-3.5 w-3.5 shrink-0 opacity-70" /> : <ChevronRight className="h-3.5 w-3.5 shrink-0 opacity-70" />}
              <Folder className="h-4 w-4 shrink-0" strokeWidth={1.75} />
              <span className="truncate">{n.name}</span>
            </Row>
          </CombineRow>
          {expanded[key] && <Nodes repo={repo} nodes={n.children} depth={depth + 1} />}
        </div>
      );
    }
    return (
      <Row key={key} depth={depth + 1} active={activeKey === key} dirty={isChanged(files[key])} title={`Open ${n.path}`} onClick={() => openFile(repo, n.path)}>
        <FileText className="h-4 w-4 shrink-0" strokeWidth={1.75} />
        <span className="truncate">{n.name}</span>
      </Row>
    );
  });
}

function Repo({ repo }) {
  const { expanded, paths, files, toggle } = useGitStore();
  const list = paths[repo.id];
  const tree = useMemo(() => buildTree((list || []).filter(isMarkdown)), [list]);
  const open = expanded[repo.id];
  return (
    <div>
      <CombineRow repo={repo.id} folder="" label={repo.id.split("/")[1]}>
        <Row depth={0} title={repo.id} onClick={() => toggle(repo.id)} dirty={changedKeys(files).some((k) => k.startsWith(`${repo.id}::`))}>
          {open ? <ChevronDown className="h-3.5 w-3.5 shrink-0 opacity-70" /> : <ChevronRight className="h-3.5 w-3.5 shrink-0 opacity-70" />}
          <BookMarked className="h-4 w-4 shrink-0" strokeWidth={1.75} />
          <span className="truncate font-medium text-foreground">{repo.id.split("/")[1]}</span>
          {repo.private && <Lock className="ml-auto h-3 w-3 shrink-0 opacity-40" />}
        </Row>
      </CombineRow>
      {open && !list && <p className="py-1.5 pl-9 text-[13px] text-muted-foreground">Loading files…</p>}
      {open && list && !tree.length && <p className="py-1.5 pl-9 text-[13px] text-muted-foreground">No Markdown files</p>}
      {open && <Nodes repo={repo.id} nodes={tree} depth={0} />}
    </div>
  );
}

/* The chosen repositories and their files, or the way to get them. */
export function Repositories() {
  const { configured, user, repos, set } = useGitStore();
  if (!configured || !user) return null;
  const shared = repos.length > 0 && Boolean(sharedRepo());
  return (
    <section aria-label="Repositories" className="flex min-h-0 flex-1 flex-col">
      <div className="flex items-center justify-between pb-1 pl-2.5 pr-1 pt-5 text-xs font-medium text-muted-foreground">
        <span>{shared ? "Files" : "Repositories"}</span>
        {!shared && <button type="button" title="Choose repositories" aria-label="Choose repositories" onClick={() => set({ dialog: "repos" })} className="rounded-md p-1.5 hover:bg-muted hover:text-foreground">
          <Plus className="h-4 w-4" />
        </button>}
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto pb-2">
        {repos.length ? repos.map((r) => <Repo key={r.id} repo={r} />) : (
          <button type="button" onClick={() => set({ dialog: "repos" })} className="mx-1 flex w-[calc(100%-8px)] items-center gap-2 rounded-lg border border-dashed px-3 py-2.5 text-[13px] text-muted-foreground hover:border-primary hover:text-foreground">
            <Plus className="h-4 w-4" /> Choose repositories
          </button>
        )}
      </div>
      {/* Md2Magic puts the repository of all apps here. */}
      <div data-md2magic-repo="" className="shrink-0 pb-2 empty:hidden" />
    </section>
  );
}

export function SignInCard() {
  const { configured, user } = useGitStore();
  if (!configured || user) return null;
  return (
    <section aria-label="GitHub" className="mt-auto rounded-xl border bg-card p-3.5">
      <h2 className="text-sm font-semibold">Keep files in GitHub</h2>
      <p className="mb-3 mt-1 text-[13px] leading-snug text-muted-foreground">Open and save documents in your own repositories.</p>
      <button type="button" onClick={signIn} className="flex h-9 w-full items-center justify-center gap-2 rounded-lg bg-foreground text-sm font-medium text-background hover:bg-foreground/90">
        <Github className="h-4 w-4" /> Sign in with GitHub
      </button>
    </section>
  );
}

/* Who is signed in, and the way out. */
export function Account() {
  const { user, signOut } = useGitStore();
  if (!user) return null;
  return (
    <div className="flex h-11 shrink-0 items-center gap-2.5 px-1.5">
      <span aria-hidden="true" className="grid h-7 w-7 place-items-center rounded-full bg-violet-600 text-xs font-semibold uppercase text-white">{user.login[0]}</span>
      <span className="min-w-0 flex-1 truncate text-sm">{user.login}</span>
      <button type="button" title="Sign out" aria-label={`Sign out ${user.login}`} onClick={signOut} className="rounded-lg p-2 text-muted-foreground hover:bg-muted hover:text-foreground">
        <LogOut className="h-4 w-4" />
      </button>
    </div>
  );
}

/* The open file's name and place in the header; `children` shows for a document of this browser. */
export function GitHubCrumb({ children }) {
  const { user, activeKey, files, set } = useGitStore();
  if (!user || !files[activeKey]) return children;
  const { repo, path } = splitKey(activeKey);
  return (
    <div className="flex min-w-0 items-center gap-1" title={`${repo}/${path}`}>
      <div className="min-w-0 leading-tight">
        <div className="truncate text-sm font-semibold">{path.split("/").pop()}</div>
        <div className="truncate text-xs text-muted-foreground">{[repo.split("/")[1], ...path.split("/").slice(0, -1)].join(" / ")}</div>
      </div>
      {!isNew(files[activeKey]) && (
        <button type="button" title="File history" aria-label="File history" onClick={() => set({ dialog: "history" })} className="ml-1 rounded-lg p-2 text-muted-foreground hover:bg-muted hover:text-foreground">
          <History className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}

/* "Saved" as far as this browser goes; what is not in GitHub yet is said in the bar below. */
export function SavedNote() {
  const { activeKey, files } = useGitStore();
  const file = files[activeKey];
  return <span role="status">{file ? (isChanged(file) ? "Draft saved" : "Saved") : "Saved in this browser"}</span>;
}

export function CommitButton({ onlyChanged = false }) {
  const { user, files, set } = useGitStore();
  const n = changedKeys(files).length;
  if (!user || (onlyChanged && !n)) return null;
  return (
    <button type="button" aria-label="Commit" title="Commit" onClick={() => set({ dialog: "commit" })}
      className="flex h-9 shrink-0 items-center gap-2 rounded-lg border bg-card px-3 text-sm font-medium hover:bg-muted">
      <Github className="h-4 w-4" /> Commit
      {n > 0 && <span className="grid h-[18px] min-w-[18px] place-items-center rounded-full bg-primary px-1 text-[11px] font-bold text-primary-foreground">{n}</span>}
    </button>
  );
}

function BranchSelect({ repo }) {
  const setBranch = useGitStore((s) => s.setBranch);
  const [branches, setBranches] = useState([]);
  useEffect(() => { setBranches([]); }, [repo.id]);
  const load = () => !branches.length && fetch(`/api/gh/branches?repo=${encodeURIComponent(repo.id)}`)
    .then((r) => (r.ok ? r.json() : [])).then(setBranches).catch(() => {});
  return (
    <label className="flex items-center gap-1">
      <GitBranch className="h-3.5 w-3.5" />
      <select aria-label="Branch" className="max-w-[160px] bg-transparent font-mono outline-none" value={repo.branch}
        onFocus={load} onPointerDown={load} onChange={(e) => setBranch(repo.id, e.target.value)}>
        {(branches.includes(repo.branch) ? branches : [repo.branch, ...branches]).map((b) => <option key={b}>{b}</option>)}
      </select>
    </label>
  );
}

export function GitHubStatusBar({ home = false }) {
  const { user, repos, files, activeKey, busy, note, sync, discard, set } = useGitStore();
  if (home ? !note && !busy : !note && !(user && files[activeKey])) return null;
  const repo = repos.find((r) => r.id === splitKey(activeKey).repo) || repos[0];
  const edited = isChanged(files[activeKey]);
  return (
    <div role="region" aria-label="GitHub status" className="flex h-9 shrink-0 items-center gap-3 border-t bg-background px-4 text-xs text-muted-foreground">
      {home && busy && <span role="status">{busy}</span>}
      {!home && user && repo && (
        <>
          <BranchSelect repo={repo} />
          <button type="button" disabled={!!busy} onClick={sync} title="Get the latest from GitHub" className="flex items-center gap-1 rounded-md px-1.5 py-0.5 hover:bg-muted hover:text-foreground">
            {busy ? <RefreshCw className="h-3.5 w-3.5 animate-spin" /> : edited ? <GitCommitHorizontal className="h-3.5 w-3.5 text-amber-500" /> : <CheckCircle2 className="h-3.5 w-3.5" />}
            {busy || (edited ? "Not committed" : "Synced")}
          </button>
        </>
      )}
      {note && (
        <span role="status" className={`flex min-w-0 items-center gap-2 ${note.bad ? "text-destructive" : ""}`}>
          <span className="truncate" title={note.text}>{note.text}</span>
          {note.key && <button type="button" className="shrink-0 underline" onClick={() => window.confirm("Discard your edits and use GitHub's version?") && discard(note.key)}>Discard mine</button>}
          {note.url && <a className="flex shrink-0 items-center gap-1 underline" href={note.url} target="_blank" rel="noopener">View on GitHub <ExternalLink className="h-3 w-3" /></a>}
          <button type="button" aria-label="Dismiss" className="shrink-0" onClick={() => set({ note: null })}>×</button>
        </span>
      )}
    </div>
  );
}

function RepoPicker() {
  const { all, repos, chooseRepos, set } = useGitStore();
  const [picked, setPicked] = useState(() => repos.map((r) => r.id));
  const [q, setQ] = useState("");
  const shown = all.filter((r) => r.id.toLowerCase().includes(q.toLowerCase()));
  return (
    <>
      <DialogTitle>Choose repositories</DialogTitle>
      <p className="text-xs text-muted-foreground">Only the repositories you select appear in the sidebar.</p>
      <Input autoFocus aria-label="Search repositories" className="h-8 text-xs" placeholder={`Search ${all.length} repositories…`} value={q} onChange={(e) => setQ(e.target.value)} />
      <div className="max-h-72 overflow-y-auto rounded-md border border-border">
        {!shown.length && <p className="p-3 text-center text-xs text-muted-foreground">No repositories match.</p>}
        {shown.map((r) => (
          <label key={r.id} className="flex cursor-pointer items-center gap-2 border-b border-border/50 px-3 py-2 text-xs last:border-0 hover:bg-muted">
            <input type="checkbox" checked={picked.includes(r.id)} onChange={(e) => setPicked((p) => (e.target.checked ? [...p, r.id] : p.filter((x) => x !== r.id)))} />
            <span className="min-w-0 flex-1 truncate">{r.id}</span>
            {r.private && <Lock className="h-3 w-3 opacity-40" />}
          </label>
        ))}
      </div>
      <div className="flex items-center justify-between">
        <span className="text-xs text-muted-foreground">{picked.length} selected</span>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" className="h-8 text-xs" onClick={() => set({ dialog: "" })}>Cancel</Button>
          <Button size="sm" className="h-8 text-xs" onClick={() => chooseRepos(picked)}>Use selected</Button>
        </div>
      </div>
    </>
  );
}

const DIFF_STYLE = { "+": "bg-emerald-500/15", "-": "bg-red-500/15", "@": "text-muted-foreground", " ": "" };
const MAX_SHOWN = 800;

function Changes({ before, after, label }) {
  const lines = useMemo(() => diffLines(before, after), [before, after]);
  return (
    <div aria-label={`Changes in ${label}`} role="group" className="max-h-64 overflow-auto border-t border-border/50 bg-muted/20 py-1 font-mono text-[11px] leading-relaxed">
      {lines.slice(0, MAX_SHOWN).map((l, i) => (
        <div key={i} className={`flex gap-2 px-3 ${DIFF_STYLE[l.type]}`}>
          <span className="w-2 shrink-0 select-none">{l.type === "@" ? "" : l.type}</span>
          <span className="min-w-0 whitespace-pre-wrap break-words">{l.text}</span>
        </div>
      ))}
      {lines.length > MAX_SHOWN && <p className="px-3 text-muted-foreground">{lines.length - MAX_SHOWN} more lines not shown.</p>}
    </div>
  );
}

function CommitForm() {
  const { files, repos, activeKey, paths, busy, note, push, discard, set } = useGitStore();
  const fileName = useDocStore((s) => s.fileName);
  const changed = changedKeys(files);
  // a single change is shown straight away
  const [shown, setShown] = useState(() => (changed.length === 1 ? changed[0] : ""));
  const editing = useLibrary((s) => s.open !== "");
  const local = editing && !files[activeKey];
  const [message, setMessage] = useState("");
  const [pullRequest, setPullRequest] = useState(false);
  const [adding, setAdding] = useState(false);
  const [addRepo, setAddRepo] = useState(repos[0]?.id || "");
  const [addPath, setAddPath] = useState(`${fileName || "document"}.md`);
  const [template, setTemplate] = useState(false);
  const templateRepo = splitKey(activeKey).repo || addRepo;
  const path = addPath.trim().replace(/^\/+/, "");
  const taken = adding && paths[addRepo]?.includes(path);
  const nothing = !changed.length && !(adding && isMarkdown(path) && addRepo && !taken) && !(template && templateRepo);
  const fallback = changed.length === 1 ? `${isNew(files[changed[0]]) ? "Add" : "Update"} ${splitKey(changed[0]).path}` : "Update documents";
  return (
    <>
      <DialogTitle>Commit &amp; push</DialogTitle>
      <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <GitBranch className="h-3.5 w-3.5" /> {changed.length} changed {changed.length === 1 ? "file" : "files"}
      </p>
      {changed.length > 0 && (
        <ul aria-label="Changed files" className="max-h-[45vh] shrink-0 overflow-y-auto rounded-md border border-border">
          {changed.map((k) => {
            const { repo, path: p } = splitKey(k);
            return (
              <li key={k} className="border-b border-border/50 text-xs last:border-0">
                <div className="flex items-center gap-2 px-3 py-1.5">
                {isNew(files[k]) ? <span title="New" className="font-mono font-bold text-emerald-600">A</span> : <span title="Modified" className="font-mono font-bold text-amber-500">M</span>}
                <button type="button" aria-expanded={shown === k} title="Show what changed" className="min-w-0 flex-1 truncate text-left hover:underline" onClick={() => setShown(shown === k ? "" : k)}>
                  <span className="text-muted-foreground">{repo.split("/")[1]}/</span>{p}
                </button>
                <span className="font-mono text-muted-foreground">{files[k].branch}</span>
                <button type="button" aria-label={`Discard ${p}`} title={isNew(files[k]) ? "Delete this new file" : "Discard: go back to the version on GitHub"} className="rounded p-1 text-muted-foreground hover:text-destructive"
                  onClick={() => window.confirm(isNew(files[k]) ? `Delete ${p}? It is only in this browser.` : `Discard your changes to ${p}?`) && discard(k)}>
                  <Undo2 className="h-3.5 w-3.5" />
                </button>
                </div>
                {shown === k && <Changes before={files[k].orig ?? ""} after={files[k].text} label={p} />}
              </li>
            );
          })}
        </ul>
      )}
      {local && repos.length > 0 && (
        <div className="space-y-2">
          <label className="flex items-center gap-2 text-xs">
            <input type="checkbox" checked={adding} onChange={(e) => setAdding(e.target.checked)} /> Add the open document to a repository
          </label>
          {adding && (
            <div className="flex gap-2">
              <select aria-label="Repository" className="h-8 min-w-0 rounded-md border border-input bg-background px-2 text-xs" value={addRepo} onChange={(e) => setAddRepo(e.target.value)}>
                {repos.map((r) => <option key={r.id}>{r.id}</option>)}
              </select>
              <Input aria-label="File path" className="h-8 text-xs" value={addPath} onChange={(e) => setAddPath(e.target.value)} />
            </div>
          )}
          {taken && <p className="text-xs text-destructive">That file already exists. Open it from the sidebar to change it.</p>}
        </div>
      )}
      {editing && templateRepo && (
        <label className="flex items-center gap-2 text-xs">
          <input type="checkbox" checked={template} onChange={(e) => setTemplate(e.target.checked)} />
          Save the current template to {templateRepo.split("/")[1]}/{TEMPLATE_FILE}
        </label>
      )}
      <Input aria-label="Commit message" className="h-8 text-xs" placeholder={fallback} value={message} onChange={(e) => setMessage(e.target.value)} />
      <label className="flex items-center gap-2 text-xs">
        <input type="checkbox" checked={pullRequest} onChange={(e) => setPullRequest(e.target.checked)} /> Open a pull request instead
      </label>
      {note?.bad && <p role="alert" className="text-xs text-destructive">{note.text}</p>}
      <div className="flex justify-end gap-2">
        <Button variant="outline" size="sm" className="h-8 text-xs" onClick={() => set({ dialog: "" })}>Cancel</Button>
        <Button size="sm" className="h-8 text-xs" disabled={!!busy || nothing}
          onClick={() => push({ message: message.trim() || fallback, pullRequest, add: adding ? { repo: addRepo, path } : null, template: template ? templateRepo : null })}>
          {busy || (pullRequest ? "Open pull request" : "Push to GitHub")}
        </Button>
      </div>
    </>
  );
}

const getJson = async (route, params) => {
  const res = await fetch(`${route}?${new URLSearchParams(params)}`);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "GitHub request failed");
  return data;
};

/* The file's earlier commits: read one, then bring it back as a draft. */
function FileHistory() {
  const { files, activeKey, restore, set } = useGitStore();
  const { repo, path } = splitKey(activeKey);
  const file = files[activeKey];
  const [list, setList] = useState(null);
  const [picked, setPicked] = useState(null); // { sha, text }
  const [error, setError] = useState("");

  useEffect(() => {
    if (!file) return;
    getJson("/api/gh/history", { repo, ref: file.branch, path }).then(setList).catch((e) => setError(e.message));
  }, [activeKey]);

  const show = (sha) => {
    setError("");
    setPicked({ sha });
    getJson("/api/gh/file", { repo, ref: sha, path })
      .then(({ text }) => setPicked((p) => (p?.sha === sha ? { sha, text } : p)))
      .catch((e) => setError(e.message));
  };

  const bringBack = () => {
    if (isChanged(file) && !window.confirm("Replace your uncommitted edits with this version?")) return;
    restore(picked.text);
  };

  return (
    <>
      <DialogTitle>History of {path.split("/").pop()}</DialogTitle>
      {!list && !error && <p className="text-xs text-muted-foreground">Loading…</p>}
      {list && !list.length && <p className="text-xs text-muted-foreground">No commits yet on {file?.branch}.</p>}
      {list?.length > 0 && (
        <ul aria-label="Versions" className="max-h-48 shrink-0 overflow-y-auto rounded-md border border-border">
          {list.map((c) => (
            <li key={c.sha} className="border-b border-border/50 last:border-0">
              <button type="button" aria-pressed={picked?.sha === c.sha} onClick={() => show(c.sha)}
                className={`flex w-full items-baseline gap-2 px-3 py-1.5 text-left text-xs hover:bg-muted ${picked?.sha === c.sha ? "bg-primary/15" : ""}`}>
                <span className="min-w-0 flex-1 truncate">{c.message}</span>
                <span className="shrink-0 text-[11px] text-muted-foreground">{c.author} · {c.date && new Date(c.date).toLocaleDateString()}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {picked && (
        <pre aria-label="Version text" className="max-h-64 min-h-24 overflow-auto whitespace-pre-wrap rounded-md border border-border bg-muted/30 p-3 text-[11px]">
          {picked.text ?? "Loading…"}
        </pre>
      )}
      {error && <p role="alert" className="text-xs text-destructive">{error}</p>}
      <div className="flex justify-end gap-2">
        <Button variant="outline" size="sm" className="h-8 text-xs" onClick={() => set({ dialog: "" })}>Close</Button>
        <Button size="sm" className="h-8 text-xs" disabled={picked?.text === undefined || picked.text === file?.text} onClick={bringBack}>
          Restore this version
        </Button>
      </div>
    </>
  );
}

export function GitHubDialogs({ onInsert }) {
  const { user, dialog, set } = useGitStore();
  return (
    <Dialog open={!!user && !!dialog} onOpenChange={(open) => !open && set({ dialog: "" })}>
      <DialogContent className="flex max-h-[90vh] max-w-lg flex-col gap-3 overflow-y-auto" aria-describedby={undefined}>
        {dialog === "repos" && <RepoPicker />}
        {dialog === "commit" && <CommitForm />}
        {dialog === "history" && <FileHistory />}
        {dialog === "diagram" && <DiagramPicker onInsert={onInsert} />}
      </DialogContent>
    </Dialog>
  );
}
