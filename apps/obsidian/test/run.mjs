/** Uses the plugin in the real Obsidian. OBSIDIAN: the program. PICTURES: a folder for pictures. */
import assert from "node:assert/strict";
import { cp, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import http from "node:http";
import { tmpdir } from "node:os";
import path from "node:path";
import { start } from "./obsidian.mjs";

const root = path.join(import.meta.dirname, "..");
const home = await mkdtemp(path.join(tmpdir(), "md2magic-"));
const vault = path.join(home, "vault");
const plugin = path.join(vault, ".obsidian/plugins/md-to-magic");
await cp(path.join(root, "test/vault"), vault, { recursive: true });
for (const f of ["main.js", "manifest.json", "styles.css"]) await cp(path.join(root, f), path.join(plugin, f));
await writeFile(path.join(vault, ".obsidian/community-plugins.json"), '["md-to-magic"]');
const server = http.createServer((_, res) => res.setHeader("content-type", "application/json").end('{"from":"the server"}')).listen(0, "127.0.0.1");
await new Promise((r) => server.once("listening", r));
await writeFile(path.join(vault, "api/local.yaml"), `openapi: 3.1.0\ninfo: { title: Local, version: "1" }\nservers: [{ url: "http://localhost:${server.address().port}" }]\npaths: { /things: { get: { summary: List things, responses: { "200": { description: ok } } } } }\n`);

const { page, stop } = await start({ vault, home });
page.setDefaultTimeout(15_000);
const broken = [];
page.on("pageerror", (e) => broken.push(e.message));
const open = (file, mode = "preview") => page.evaluate(async ([f, m]) => { await app.workspace.getLeaf(false).openFile(app.vault.getFileByPath(f), { state: { mode: m } }); }, [file, mode]);
const command = (id) => page.evaluate((x) => void app.commands.executeCommandById(`md-to-magic:${x}`), id);
const view = page.locator(".md2magic-view .md2magic-frame");
const inside = view.contentFrame();
const picture = async (name) => { if (process.env.PICTURES) { await page.waitForTimeout(500); await page.screenshot({ path: path.join(process.env.PICTURES, `${name}.png`) }); } };
const check = async (name, run) => { await run(); console.log("ok", name); };
try {
  await check("a .dbml file is a page", async () => { await open("shop.dbml"); await inside.locator("h1", { hasText: "Online shop" }).first().waitFor(); await picture("database"); });
  await check("its text can be changed here", async () => {
    await command("turn");
    await page.locator(".md2magic-view .cm-content").click();
    await page.keyboard.press("Control+Home");
    await page.keyboard.type("// hello\n");
    await command("turn");
    await inside.locator("h1", { hasText: "Online shop" }).first().waitFor();
    assert.match(await readFile(path.join(vault, "shop.dbml"), "utf8"), /^\/\/ hello\n/);
  });
  await check("shortcuts of Obsidian work in a page", async () => { await inside.locator("body").press("Control+p"); await page.locator(".prompt").waitFor(); await page.keyboard.press("Escape"); });
  await check("an OpenAPI file is a page, and sends requests", async () => {
    await open("api/local.yaml");
    await inside.getByText("List things").locator("visible=true").first().click();
    await inside.getByRole("button", { name: /Try it/ }).first().click();
    await inside.getByRole("button", { name: /^Send/ }).first().click();
    await inside.getByText("the server").first().waitFor();
  });
  await check("another YAML file is text", async () => { await open("plain.yaml"); await page.locator(".md2magic-view .cm-content", { hasText: "not an api" }).waitFor(); });
  await check("a note stays a note, with its blocks drawn", async () => {
    await open("Note.md");
    assert.equal(await page.evaluate(() => app.workspace.activeLeaf.view.getViewType()), "markdown");
    await page.locator(".md2magic-box:not(.is-loading)").nth(1).waitFor();
    await picture("note");
  });
  await check("a diagram is presented, and closed", async () => {
    await page.locator(".md2magic-button", { hasText: "Present" }).first().click();
    const shown = page.locator(".md2magic-present iframe").contentFrame();
    await shown.getByRole("button", { name: "Play" }).waitFor();
    await picture("present");
    await shown.getByRole("button", { name: "Close" }).first().click();
    await page.locator(".md2magic-present").waitFor({ state: "detached" });
  });
  await check("a page follows its note letter by letter", async () => {
    await command("open-page");
    await inside.getByText("Text before.").waitFor();
    await page.evaluate(() => app.workspace.getLeavesOfType("markdown")[0].view.editor.replaceRange("Typed right now. ", { line: 2, ch: 0 }));
    await inside.getByText("Typed right now.").waitFor();
    await picture("page");
  });
  await check("light", async () => { await page.evaluate(() => void app.changeTheme("moonstone")); await inside.locator("html:not(.dark)").waitFor(); });
  assert.deepEqual(broken, []);
} catch (e) {
  await picture("failed");
  console.error(e);
  process.exitCode = 1;
} finally {
  stop();
  server.close();
  await new Promise((r) => setTimeout(r, 1000));
  await rm(home, { recursive: true, force: true, maxRetries: 3 }).catch(() => {});
  process.exit();
}
