import { existsSync } from "node:fs";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { BRAND } from "@/lib/brand";

const gh = { exists: vi.fn(), repo: vi.fn(), file: vi.fn(), contribute: vi.fn() };
vi.mock("@/server/github/route-helpers", () => ({
  bad: (error: string, status = 400) => Response.json({ error }, { status }),
  withGitHub: (run: (client: typeof gh, session: { login: string; name: string }) => unknown) => run(gh, { login: "ada", name: "Ada" }),
}));
const { POST } = await import("@/app/api/community/submit/route");

describe("a community template from the app", () => {
  beforeEach(() => {
    gh.exists.mockResolvedValue(false);
    gh.repo.mockResolvedValue({ default_branch: "main" });
    gh.file.mockResolvedValue("[]");
    gh.contribute.mockResolvedValue({ url: "https://github.com/x/pull/1" });
  });

  it("goes to Md2Magic, into the folder of md2slides", async () => {
    const body = { id: "my-talk", name: "My talk", description: "A talk about one thing", category: "Business", md: "# Hello\n\nOne thing\n" };
    const res = await POST(new Request("http://localhost/api/community/submit", { method: "POST", body: JSON.stringify(body) }));
    expect(await res.json()).toEqual({ url: "https://github.com/x/pull/1" });
    expect(gh.exists).toHaveBeenCalledWith("moovendhan-v/Md2Magic", "apps/md2slides/community/templates/my-talk");
    const [upstream, , , files] = gh.contribute.mock.calls[0];
    expect(upstream).toBe("moovendhan-v/Md2Magic");
    expect(files.map((f: { path: string }) => f.path)).toEqual(["deck.md", "meta.json"].map((f) => `apps/md2slides/community/templates/my-talk/${f}`).concat("apps/md2slides/community/CONTRIBUTORS.json"));
    expect(existsSync(`../../${BRAND.folder}/community/CONTRIBUTORS.json`)).toBe(true);
  });
});
