import { HttpException, Injectable } from "@nestjs/common";
import { Config } from "./config.js";
import type { Session } from "./session.js";

const WEB = "https://github.com";
const API = "https://api.github.com";

export type Grant = Pick<Session, "token" | "scope" | "expires" | "refresh">;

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
    const u = await this.get<{ login: string; name: string | null; avatar_url: string }>(token, "/user");
    return { login: u.login, name: u.name || u.login, avatar: u.avatar_url };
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

  private async get<T>(token: string, path: string): Promise<T> {
    const res = await fetch(API + path, {
      headers: { authorization: `Bearer ${token}`, accept: "application/vnd.github+json", "x-github-api-version": "2022-11-28", "user-agent": "md2magic" },
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) {
      const { message } = (await res.json().catch(() => ({}))) as { message?: string };
      throw new HttpException(message || `GitHub answered ${res.status}`, res.status >= 500 ? 502 : res.status);
    }
    return (await res.json()) as T;
  }
}
