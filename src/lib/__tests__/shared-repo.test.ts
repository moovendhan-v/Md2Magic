import { afterEach, expect, it, vi } from "vitest";
import { onSharedRepo, sharedRepo, shareRepo, shownRepos } from "../shared-repo";

const page = (hostname: string, cookie = "") => {
  const written: string[] = [];
  vi.stubGlobal("location", { hostname, protocol: "https:" });
  vi.stubGlobal("document", { get cookie() { return cookie; }, set cookie(c: string) { written.push(c); } });
  const events = new EventTarget();
  for (const f of ["addEventListener", "removeEventListener", "dispatchEvent"] as const) vi.stubGlobal(f, events[f].bind(events));
  return written;
};
afterEach(() => vi.unstubAllGlobals());

it("knows the repository of all apps in Md2Magic, and nowhere else", () => {
  page("slides.md2magic.example.com", "theme=dark; md2magic_repo=ada/shop.js; a=b");
  expect(sharedRepo()).toBe("ada/shop.js");
  page("slides.md2magic.example.com", "md2magic_repo=<script>");
  expect(sharedRepo()).toBe("");
  const written = page("md2slides.example.com", "md2magic_repo=ada/shop");
  expect(sharedRepo()).toBe("");
  shareRepo("ada/other");
  expect(written).toEqual([]);
});

it("takes the other apps to the repository of a link", () => {
  const written = page("slides.md2magic.example.com", "md2magic_repo=ada/shop");
  shareRepo("ada/shop");
  shareRepo("no; Domain=evil");
  expect(written).toEqual([]);
  shareRepo("ada/talks");
  expect(written).toEqual(["md2magic_repo=ada/talks; Domain=md2magic.example.com; Path=/; Max-Age=31536000; SameSite=Lax; Secure"]);
});

it("hears of another one, and keeps those with open work in the list", () => {
  page("slides.md2magic.example.com");
  const heard: string[] = [];
  const stop = onSharedRepo((r) => heard.push(r));
  dispatchEvent(new CustomEvent("md2magic:repo", { detail: "ada/talks" }));
  stop();
  dispatchEvent(new CustomEvent("md2magic:repo", { detail: "ada/shop" }));
  expect(heard).toEqual(["ada/talks"]);
  expect(shownRepos("a/a", ["b/b", "a/a", "b/b"])).toEqual(["a/a", "b/b"]);
});
