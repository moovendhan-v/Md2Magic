import { HttpException, Injectable } from "@nestjs/common";
import { Config } from "./config.js";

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
    return `${this.config.github.web}/login/oauth/authorize?${q}`;
  }

  private get callbackUrl() {
    return `${this.config.origin}/api/auth/github/callback`;
  }

  async exchange(code: string): Promise<{ token: string; scope: string } | null> {
    const { clientId, clientSecret, web } = this.config.github;
    const res = await fetch(`${web}/login/oauth/access_token`, {
      method: "POST",
      headers: { accept: "application/json", "content-type": "application/json" },
      body: JSON.stringify({ client_id: clientId, client_secret: clientSecret, code, redirect_uri: this.callbackUrl }),
      signal: AbortSignal.timeout(10_000),
    });
    const body = (await res.json().catch(() => ({}))) as { access_token?: string; scope?: string };
    return body.access_token ? { token: body.access_token, scope: body.scope || "" } : null;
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
    const res = await fetch(this.config.github.api + path, {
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
