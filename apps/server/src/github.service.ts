import { HttpException, Injectable } from "@nestjs/common";
import { Config } from "./config.js";
import { type Entry, type FileEntry, describe, describeApi, isNamedApi, isOurs, mayBeApi, picturesOf } from "./files.js";
import type { Session } from "./session.js";
import { rightVoice } from "./voice-head.js";

const WEB = "https://github.com";
const API = "https://api.github.com";

/** To find out what a file is for, it has to be read. At most this much of a repository is. */
const READ = { files: 300, maybeApis: 100, perRequest: 100, fileBytes: 100_000, bytes: 4_000_000 };

export type Grant = Pick<Session, "token" | "scope" | "expires" | "refresh">;

/** What is not there is no mistake. */
const orNull = <T>(asked: Promise<T>): Promise<T | null> =>
  asked.catch((err: unknown) => {
    if (err instanceof HttpException && err.getStatus() === 404) return null;
    throw err;
  });

/** A branch that only takes pull requests. */
const isGuarded = (err: unknown) => err instanceof HttpException && [403, 409, 422].includes(err.getStatus());

/** A commit that changed a file. */
export interface Version {
  id: string;
  message: string;
  author: string;
  avatar: string;
  date: string;
}
const VERSIONS = 50;
/** More than a person writes, and still quick to draw. */
const MAX_FILE = 2_000_000;
/** Where voices are kept that are not beside their files. It has one commit, so what was replaced takes no room. */
const VOICES = "md2magic-voice";
/** For one file that an app saves. */
export const MAX_SAVED = 12_000_000;
/** More than an hour of speech. */
export const MAX_VOICE = 12_000_000;

export interface Repo {
  id: string;
  description: string;
  language: string;
  private: boolean;
  url: string;
  pushedAt: string;
}

@Injectable()
export class GitHubService {
  constructor(private readonly config: Config) {}

  authorizeUrl(state: string) {
    const q = new URLSearchParams({ client_id: this.config.github.clientId, redirect_uri: this.callbackUrl, scope: "repo read:user", state });
    return `${WEB}/login/oauth/authorize?${q}`;
  }

  private get callbackUrl() {
    return `${this.config.origin}/api/auth/github/callback`;
  }

  exchange(code: string) {
    return this.grant({ code, redirect_uri: this.callbackUrl });
  }

  refresh(refreshToken: string) {
    return this.grant({ grant_type: "refresh_token", refresh_token: refreshToken });
  }

  /** Null when GitHub refuses; throws when it can't be asked. */
  private async grant(params: Record<string, string>): Promise<Grant | null> {
    const { clientId, clientSecret } = this.config.github;
    const res = await fetch(`${WEB}/login/oauth/access_token`, {
      method: "POST",
      headers: { accept: "application/json", "content-type": "application/json" },
      body: JSON.stringify({ client_id: clientId, client_secret: clientSecret, ...params }),
      signal: AbortSignal.timeout(10_000),
    });
    if (res.status >= 500 || res.status === 429) throw new Error(`GitHub answered ${res.status}`);
    const body = (await res.json()) as { access_token?: string; scope?: string; expires_in?: number; refresh_token?: string };
    if (!body.access_token) return null;
    return {
      token: body.access_token,
      scope: body.scope || "",
      ...(body.expires_in && body.refresh_token ? { expires: Date.now() + body.expires_in * 1000, refresh: body.refresh_token } : {}),
    };
  }

  async revoke(token: string) {
    const { clientId, clientSecret } = this.config.github;
    const res = await fetch(`${API}/applications/${encodeURIComponent(clientId)}/token`, {
      method: "DELETE",
      headers: {
        authorization: `Basic ${Buffer.from(`${clientId}:${clientSecret}`).toString("base64")}`,
        accept: "application/vnd.github+json", "content-type": "application/json", "user-agent": "md2magic",
      },
      body: JSON.stringify({ access_token: token }),
      signal: AbortSignal.timeout(5000),
    });
    // 404 and 422: GitHub no longer knows the token, which is just as good.
    if (!res.ok && res.status !== 404 && res.status !== 422) throw new Error(`GitHub answered ${res.status}`);
  }

  async user(token: string) {
    const u = await this.get<{ id: number; login: string; name: string | null; avatar_url: string }>(token, "/user");
    return { id: u.id, login: u.login, name: u.name || u.login, avatar: u.avatar_url };
  }

  async repos(token: string): Promise<Repo[]> {
    const list = await this.get<Record<string, any>[]>(token, "/user/repos?per_page=100&sort=pushed&affiliation=owner,collaborator,organization_member");
    return list.map((r) => ({
      id: r.full_name,
      description: r.description || "",
      language: r.language || "",
      private: r.private,
      url: r.html_url,
      pushedAt: r.pushed_at,
    }));
  }

  /** The files on the default branch that a product can open. */
  async files(token: string, repo: string): Promise<{ files: FileEntry[]; truncated: boolean }> {
    let tree: { tree: { path: string; type: string; sha: string; size?: number }[]; truncated: boolean };
    try {
      tree = await this.get(token, `/repos/${repo}/git/trees/HEAD?recursive=1`);
    } catch (err) {
      // GitHub's answer for a repository without any commits.
      if (err instanceof HttpException && err.getStatus() === 409) return { files: [], truncated: false };
      throw err;
    }
    const blobs = tree.tree.filter((e) => e.type === "blob").map(({ path, sha, size = 0 }) => ({ path, sha, size }));
    const entries = blobs.filter((e) => isOurs(e.path));
    const svgs = blobs.filter((e) => e.path.endsWith(".svg"));
    // An API can have any name, so some more files are read. Those that say it in their name come first.
    const named = blobs.filter((e) => isNamedApi(e.path));
    const maybe = [...named, ...blobs.filter((e) => mayBeApi(e.path) && !isNamedApi(e.path)).slice(0, READ.maybeApis)];
    const texts = await this.texts(token, repo, [...named.slice(0, 20), ...entries, ...maybe.slice(Math.min(named.length, 20))]);
    const files = entries.map((e) => {
      const file = describe(e.path, texts.get(e.sha) ?? "");
      const pictures = file.app === "arch" ? picturesOf(e.path, svgs) : [];
      return pictures.length ? { ...file, pictures } : file;
    });
    const apis = maybe.flatMap((e) => describeApi(e.path, texts.get(e.sha) ?? "") ?? []);
    return { files: [...files, ...apis], truncated: tree.truncated };
  }

  async file(token: string, repo: string, path: string, version = "HEAD"): Promise<{ text: string }> {
    const where = path.split("/").map(encodeURIComponent).join("/");
    const res = await this.ask(token, `/repos/${repo}/contents/${where}?ref=${version}`, undefined, "application/vnd.github.raw+json");
    const text = await res.text();
    if (text.length > MAX_FILE) throw new HttpException("This file is too large to show here", 413);
    return { text };
  }

  async versions(token: string, repo: string, path: string, page: number): Promise<{ versions: Version[]; more: boolean }> {
    const query = new URLSearchParams({ path, per_page: String(VERSIONS), page: String(page) });
    const list = await this.get<{ sha: string; commit: { message: string; author: { name: string; date: string } | null }; author: { login: string; avatar_url: string } | null }[]>(token, `/repos/${repo}/commits?${query}`);
    return {
      versions: list.map((c) => ({ id: c.sha, message: c.commit.message.split("\n")[0].slice(0, 200), author: c.author?.login || c.commit.author?.name || "", avatar: c.author?.avatar_url || "", date: c.commit.author?.date || "" })),
      more: list.length === VERSIONS,
    };
  }

  /** The voice that was saved for a file, or null. `hash`: of the text that it should be for. */
  voice(token: string, repo: string, path: string, hash?: string): Promise<Buffer | null> {
    const where = `/repos/${repo}/contents/${`${path}.voice`.split("/").map(encodeURIComponent).join("/")}`;
    const read = (ref: string) => async () => {
      const res = await orNull(this.ask(token, where + ref, undefined, "application/vnd.github.raw+json"));
      const voice = res && Buffer.from(await res.arrayBuffer());
      return voice && voice.length <= MAX_VOICE ? voice : null;
    };
    return rightVoice(hash, read(""), read(`?ref=${VOICES}`));
  }

  /** Where a voice can be saved, and whether this person may. */
  async voiceHome(token: string, repo: string, path: string) {
    const folder = path.split("/").slice(0, -1).map(encodeURIComponent).join("/");
    const [about, near] = await Promise.all([
      this.get<{ default_branch: string; private: boolean; permissions?: { push?: boolean } }>(token, `/repos/${repo}`),
      orNull(this.get<{ path: string }[]>(token, `/repos/${repo}/contents/${folder}`)),
    ]);
    return { branch: about.default_branch, push: about.permissions?.push === true, public: !about.private, beside: Array.isArray(near) && near.some((f) => f.path === `${path}.voice`) };
  }

  /** Saves the voice of a file: beside it, or on the branch for voices. */
  async saveVoice(token: string, repo: string, path: string, voice: Buffer, beside: boolean) {
    const blob = await this.saveBlob(token, repo, voice);
    const branch = beside ? (await this.get<{ default_branch: string }>(token, `/repos/${repo}`)).default_branch : VOICES;
    const message = beside ? `Voice of ${path}` : "Voices of the Markdown files, made by Md2Magic";
    try {
      // Beside the file it is a commit like any other. The branch for voices has no history.
      await this.commit(token, repo, branch, `${message}\n\n[skip ci]`, [{ path: `${path}.voice`, sha: blob.sha }], beside);
    } catch (err) {
      if (beside && isGuarded(err)) throw new HttpException(`GitHub does not allow a direct push to ${branch}. Save it to the branch ${VOICES} instead.`, 409);
      throw err;
    }
  }

  /** Leaves the content of a file at GitHub. It is in no branch until it is part of a commit. */
  saveBlob(token: string, repo: string, content: Buffer) {
    return this.get<{ sha: string }>(token, `/repos/${repo}/git/blobs`, { content: content.toString("base64"), encoding: "base64" });
  }

  /** Saves files with one commit on the main branch. Without `replace`, none of them may be there already. */
  async saveFiles(token: string, repo: string, message: string, files: { path: string; sha: string }[], replace: boolean) {
    const branch = (await this.get<{ default_branch: string }>(token, `/repos/${repo}`)).default_branch;
    if (!replace) {
      const folders = [...new Set(files.map((f) => f.path.split("/").slice(0, -1).map(encodeURIComponent).join("/")))];
      const there = (await Promise.all(folders.map((f) => orNull(this.get<{ path: string }[]>(token, `/repos/${repo}/contents/${f}`))))).flatMap((l) => (Array.isArray(l) ? l.map((f) => f.path) : []));
      const taken = files.filter((f) => there.includes(f.path));
      if (taken.length) throw new HttpException(`${taken[0].path}${taken.length > 1 ? ` and ${taken.length - 1} more are` : " is"} already there`, 409);
    }
    try {
      const sha = await this.commit(token, repo, branch, message, files, true);
      return { branch, sha };
    } catch (err) {
      if (isGuarded(err)) throw new HttpException(`GitHub does not allow a direct push to ${branch}. Download the file and open a pull request with it.`, 422);
      throw err;
    }
  }

  /** `history`: it comes after the last commit. Without it, the branch has only this one. */
  private async commit(token: string, repo: string, branch: string, message: string, files: { path: string; sha: string }[], history: boolean): Promise<string> {
    const git = `/repos/${repo}/git`;
    const name = branch.split("/").map(encodeURIComponent).join("/");
    const put = async () => {
      const last = await orNull(this.get<{ object: { sha: string } }>(token, `${git}/ref/heads/${name}`));
      const base = last && (await this.get<{ tree: { sha: string } }>(token, `${git}/commits/${last.object.sha}`)).tree.sha;
      const tree = await this.get<{ sha: string }>(token, `${git}/trees`, { ...(base && { base_tree: base }), tree: files.map(({ path, sha }) => ({ path, mode: "100644", type: "blob", sha })) });
      const commit = await this.get<{ sha: string }>(token, `${git}/commits`, { message, tree: tree.sha, parents: history && last ? [last.object.sha] : [] });
      if (last) await this.ask(token, `${git}/refs/heads/${name}`, { sha: commit.sha, force: !history }, undefined, "PATCH");
      else await this.ask(token, `${git}/refs`, { ref: `refs/heads/${branch}`, sha: commit.sha });
      return commit.sha;
    };
    // Someone else may have pushed in between.
    return put().catch((err: unknown) => (err instanceof HttpException && /fast.?forward/i.test(err.message) ? put() : Promise.reject(err)));
  }

  async picture(token: string, repo: string, sha: string): Promise<Buffer> {
    const res = await this.ask(token, `/repos/${repo}/git/blobs/${sha}`, undefined, "application/vnd.github.raw+json");
    return Buffer.from(await res.arrayBuffer());
  }

  /** A picture by its path, as it is there now. */
  async image(token: string, repo: string, path: string): Promise<Buffer> {
    const where = path.split("/").map(encodeURIComponent).join("/");
    const res = await this.ask(token, `/repos/${repo}/contents/${where}`, undefined, "application/vnd.github.raw+json");
    const chunks: Uint8Array[] = [];
    let size = Number(res.headers.get("content-length") ?? 0);
    if (size <= MAX_SAVED) {
      size = 0;
      // Not all of it is kept if it is too much, whatever GitHub said before.
      for await (const chunk of res.body ?? []) if ((size += chunk.length) <= MAX_SAVED) chunks.push(chunk); else break;
    } else await res.body?.cancel();
    if (size > MAX_SAVED) throw new HttpException("This picture is larger than 12 MB", 413);
    return Buffer.concat(chunks);
  }

  /** The text of many files, by their sha. What can't be read is left out: the app is then guessed from the path. */
  private async texts(token: string, repo: string, entries: Entry[]) {
    let bytes = 0;
    const wanted = entries.filter((e) => e.size <= READ.fileBytes && /^[0-9a-f]{40,64}$/.test(e.sha)).slice(0, READ.files).filter((e) => (bytes += e.size) <= READ.bytes);
    const shas = [...new Set(wanted.map((e) => e.sha))];
    const [owner, name] = repo.split("/");
    const found = new Map<string, string>();
    const batches = Array.from({ length: Math.ceil(shas.length / READ.perRequest) }, (_, i) => shas.slice(i * READ.perRequest, (i + 1) * READ.perRequest));
    await Promise.all(batches.map(async (batch) => {
      const blobs = batch.map((sha, i) => `f${i}: object(oid: "${sha}") { ... on Blob { text } }`).join("\n");
      const query = `query($owner: String!, $name: String!) { repository(owner: $owner, name: $name) { ${blobs} } }`;
      try {
        const res = await this.get<{ data?: { repository: Record<string, { text?: string | null } | null> | null } }>(token, "/graphql", { query, variables: { owner, name } });
        batch.forEach((sha, i) => found.set(sha, res.data?.repository?.[`f${i}`]?.text ?? ""));
      } catch (err) {
        if (err instanceof HttpException && err.getStatus() === 401) throw err;
        console.warn(`Files could not be read: ${err instanceof Error ? err.message : err}`);
      }
    }));
    return found;
  }

  private async get<T>(token: string, path: string, body?: unknown): Promise<T> {
    return (await (await this.ask(token, path, body)).json()) as T;
  }

  private async ask(token: string, path: string, body?: unknown, accept = "application/vnd.github+json", method = "POST"): Promise<globalThis.Response> {
    const res = await fetch(API + path, {
      ...(body ? { method, body: JSON.stringify(body) } : {}),
      headers: { authorization: `Bearer ${token}`, accept, "x-github-api-version": "2022-11-28", "user-agent": "md2magic" },
      signal: AbortSignal.timeout(30_000),
    });
    if (!res.ok) {
      const { message } = (await res.json().catch(() => ({}))) as { message?: string };
      throw new HttpException(message || `GitHub answered ${res.status}`, res.status >= 500 ? 502 : res.status);
    }
    return res;
  }
}
