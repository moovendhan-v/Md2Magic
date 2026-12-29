import { infiniteQueryOptions, queryOptions } from "@tanstack/react-query";
import type { ProductId } from "./products";

export interface Me {
  configured: boolean;
  user: { login: string; name: string; avatar: string } | null;
}
export interface ProductStatus {
  id: ProductId;
  url: string;
  /** Where its frames come from, if that is another address. */
  frames?: string;
  startUrl: string;
  online: boolean;
  /** Whether it accepts this login. Null when that is not known. */
  accepts: boolean | null;
}
export interface Repo {
  id: string;
  description: string;
  language: string;
  private: boolean;
  url: string;
  pushedAt: string;
}

/** A file that one of the apps can open. */
export interface FileEntry {
  path: string;
  title: string;
  app: ProductId;
  /** The file itself says which app it is for. */
  tagged: boolean;
  /** A film or images. They are text here, and open in an app of their own. */
  site?: "video" | "image";
  /** Of a diagram: a picture of each page. */
  pictures?: { path: string; name: string; sha: string }[];
  /** How a document or deck begins. */
  excerpt?: string;
}

/** A commit that changed a file. */
export interface Version {
  id: string;
  message: string;
  author: string;
  avatar: string;
  date: string;
}

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

let ask: (url: string, init?: RequestInit) => Promise<Response> = (url, init) => fetch(url, init);
/** In VS Code, the extension answers instead of the server. */
export const answerWith = (other: typeof ask) => void (ask = other);

async function call<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await ask(url, init);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(res.status, data.message || res.statusText);
  return data as T;
}

/** The voice that was saved with a file. Null when there is none. */
async function voiceAt(url: string): Promise<Uint8Array<ArrayBuffer> | null> {
  const res = await ask(url);
  return res.status === 200 ? new Uint8Array(await res.arrayBuffer()) : null;
}

export const framesOf = (p: ProductStatus) => new URL(p.frames ?? p.url).origin;
export const meQuery = queryOptions({ queryKey: ["me"], queryFn: () => call<Me>("/api/auth/me") });
export const productsQuery = queryOptions({ queryKey: ["products"], queryFn: () => call<ProductStatus[]>("/api/products"), refetchInterval: 300_000 });
export const reposQuery = queryOptions({ queryKey: ["repos"], queryFn: () => call<Repo[]>("/api/repos") });
export const filesQuery = (repo: string) => queryOptions({ queryKey: ["files", repo], queryFn: () => call<{ files: FileEntry[]; truncated: boolean }>(`/api/repos/${repo}/files`), staleTime: 30_000 });
const fileUrl = (repo: string, what: string, query: Record<string, string>) => `/api/repos/${repo}/${what}?${new URLSearchParams(query)}`;
/** The text of a file. A version never changes, so it is only asked for once. */
export const fileQuery = (repo: string, path: string, version?: string) =>
  queryOptions({ queryKey: ["file", repo, path, version ?? ""], queryFn: () => call<{ text: string }>(fileUrl(repo, "file", { path, ...(version && { version }) })), staleTime: version ? Infinity : 15_000 });
/** A picture that a file shows. */
export const imageQuery = (repo: string, path: string) =>
  queryOptions({ queryKey: ["image", repo, path], queryFn: async () => {
    const res = await ask(fileUrl(repo, "image", { path }));
    if (!res.ok) throw new ApiError(res.status, (await res.json().catch(() => ({}))).message || res.statusText);
    return res.blob();
  }, staleTime: 15_000, gcTime: 60_000 });
export const versionsQuery = (repo: string, path: string) =>
  infiniteQueryOptions({
    queryKey: ["versions", repo, path],
    queryFn: ({ pageParam }) => call<{ versions: Version[]; more: boolean }>(fileUrl(repo, "versions", { path, page: String(pageParam) })),
    initialPageParam: 1,
    getNextPageParam: (last, all) => (last.more ? all.length + 1 : undefined),
    staleTime: 15_000,
  });
export const savedVoice = (repo: string, path: string, hash: string) => voiceAt(fileUrl(repo, "voice", { path, hash }));
/** Beside the file on the main branch, or on the branch for voices. */
export type VoicePlace = "main" | "branch";
export const voiceHomeQuery = (repo: string, path: string) =>
  queryOptions({ queryKey: ["voice-home", repo, path], queryFn: () => call<{ /** The main branch. */ branch: string; push: boolean; public: boolean; /** There is one beside the file. */ beside: boolean }>(fileUrl(repo, "voice-home", { path })), staleTime: 60_000 });
export const saveVoice = (repo: string, path: string, voice: Uint8Array<ArrayBuffer>, to: VoicePlace) =>
  call(fileUrl(repo, "voice", { path, to }), { method: "POST", headers: { "content-type": "application/octet-stream" }, body: voice });
/** Leaves the content of a file at GitHub, for `saveFiles`. */
export const saveBlob = (repo: string, content: Blob) => call<{ sha: string }>(`/api/repos/${repo}/blob`, { method: "POST", headers: { "content-type": "application/octet-stream" }, body: content });
/** One commit on the main branch. */
export const saveFiles = (repo: string, what: { message: string; replace: boolean; files: { path: string; sha: string }[] }) => call<{ branch: string; sha: string }>(`/api/repos/${repo}/save`, send(what));
/** A link to a file that its owner made. */
export interface Share {
  id: string;
  repo: string;
  file: string;
  title: string;
  /** Whether it has one. */
  password: boolean;
  updated: number;
  expires: number | null;
}
export const sharesQuery = queryOptions({ queryKey: ["shares"], queryFn: () => call<Share[]>("/api/shares") });
const send = (body: unknown): RequestInit => ({ method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
/** Without `password` or `days`, a link keeps what it has; null takes it away. */
export const share = (what: { repo: string; file: string; title: string; app: ProductId; password?: string | null; days?: number | null }) => call<Share>("/api/shares", send(what));
export const endShare = (id: string) => call(`/api/shares/${id}`, { method: "DELETE" });

/** What someone with a link sees. */
export type Shared = { locked: true } | { locked?: undefined; title: string; file: string; app: ProductId; text: string; updated: number; /** Of a page that an AI tool made: when it is deleted. */ until?: number };
export const openShared = (id: string, password?: string) => call<Shared>(`/api/shared/${encodeURIComponent(id)}`, send({ password }));
export const sharedVoice = (id: string) => voiceAt(`/api/shared/${encodeURIComponent(id)}/voice`);
export const sharedQuery = (id: string) => queryOptions({ queryKey: ["shared", id], queryFn: () => openShared(id), staleTime: Infinity });
/** A page with a link, for a file that is in no repository. */
export const makePage = (markdown: string) => call<{ url: string; expires: string }>("/api/pages", send({ markdown }));
export const signOut = () => call("/api/auth/logout", { method: "POST" });
export const loginUrl = (next?: ProductId) => `/api/auth/github/login${next ? `?next=${next}` : ""}`;
