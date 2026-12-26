import { queryOptions } from "@tanstack/react-query";
import type { ProductId } from "./products";

export interface Me {
  configured: boolean;
  user: { login: string; name: string; avatar: string } | null;
}
export interface ProductStatus {
  id: ProductId;
  url: string;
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
  /** Of a diagram: a picture of each page. */
  pictures?: { path: string; name: string; sha: string }[];
  /** How a document or deck begins. */
  excerpt?: string;
}

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

async function call<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, init);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(res.status, data.message || res.statusText);
  return data as T;
}

export const meQuery = queryOptions({ queryKey: ["me"], queryFn: () => call<Me>("/api/auth/me") });
export const productsQuery = queryOptions({ queryKey: ["products"], queryFn: () => call<ProductStatus[]>("/api/products"), refetchInterval: 30_000 });
export const reposQuery = queryOptions({ queryKey: ["repos"], queryFn: () => call<Repo[]>("/api/repos") });
export const filesQuery = (repo: string) => queryOptions({ queryKey: ["files", repo], queryFn: () => call<{ files: FileEntry[]; truncated: boolean }>(`/api/repos/${repo}/files`), staleTime: 30_000 });
export const signOut = () => call("/api/auth/logout", { method: "POST" });
export const loginUrl = (next?: ProductId) => `/api/auth/github/login${next ? `?next=${next}` : ""}`;
