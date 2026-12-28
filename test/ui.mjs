/* Drives the built site in a browser: the template designer, saved work, and
   GitHub sync through the real Worker against a pretend GitHub.
   Needs `npm run build` and playwright with Chromium. */
import JSZip from "jszip";
import { chromium } from "playwright";
import { createServer } from "node:http";
import { createHash } from "node:crypto";
import { deflateRawSync } from "node:zlib";
import { existsSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
import worker from "../worker/index.js";

const root = path.resolve("out");
const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".woff2": "font/woff2", ".svg": "image/svg+xml", ".png": "image/png" };
const PNG = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhWpN3wAAAABJRU5ErkJggg==", "base64");

/* ── pretend GitHub ── */
const blob = (text) => createHash("sha1").update(`blob ${Buffer.byteLength(text)}\0${text}`).digest("hex");
let files, commits, head, pending;
const resetGitHub = () => {
  files = { "docs/a.md": "# From repo\n", "docs/b.md": "# Second\n" };
  commits = [];
  head = 1;
};
function github(method, route, query, body) {
  if (route === "/login/oauth/access_token") return { access_token: "gho_test" };
  if (route === "/user") return { login: "sam", avatar_url: "" };
  if (route === "/user/repos") return [{ full_name: "sam/notes", private: true, default_branch: "main", permissions: { push: true } }];
  if (route.endsWith("/branches")) return [{ name: "main" }];
  if (route === "/repos/sam/notes/commits") {
    return [["new1", "Latest wording"], ["old1", "First draft\n\nLonger note"]].map(([sha, message]) => ({ sha, html_url: "", commit: { message, author: { name: "Sam", date: "2026-01-02T00:00:00Z" } } }));
  }
  if (query.get("ref") === "old1") return { encoding: "base64", content: Buffer.from("# As it was\n").toString("base64"), sha: "o" };
  if (route.includes("/git/ref/heads/")) return { object: { sha: `c${head}` } };
  if (route.includes("/git/commits/")) return { tree: { sha: `t${head}` } };
  if (method === "GET" && route.includes("/git/trees/")) return { tree: Object.keys(files).map((p) => ({ path: p, type: "blob" })) };
  if (route.endsWith("/git/blobs")) return { sha: blob(body.content) };
  if (route.endsWith("/git/trees")) { pending = body.tree; return { sha: "tree" }; }
  if (route.endsWith("/git/commits")) { commits.push(pending.map((f) => f.path)); return { sha: "new", html_url: "https://github.com/sam/notes/commit/new" }; }
  if (method === "PATCH") { for (const f of pending) files[f.path] = f.content ?? f.sha; head++; return {}; }
  const file = decodeURIComponent(route.match(/\/contents\/(.+)$/)?.[1] || "");
  if (files[file] !== undefined) return { encoding: "base64", content: Buffer.from(files[file]).toString("base64"), sha: blob(files[file]) };
}

/* ── the site: static files, the Worker for /api, GitHub under /_gh ── */
const asset = (pathname) => {
  let file = path.join(root, decodeURIComponent(pathname));
  if (existsSync(`${file}.html`)) file += ".html"; // as Cloudflare does
  if (!file.startsWith(root) || !existsSync(file) || statSync(file).isDirectory()) file = path.join(root, "index.html");
  return new Response(readFileSync(file), { headers: { "content-type": types[path.extname(file)] || "application/octet-stream" } });
};
let origin;
const server = createServer(async (req, res) => {
  const url = new URL(req.url, origin);
  const chunks = [];
  for await (const c of req) chunks.push(c);
  const body = chunks.length ? Buffer.concat(chunks) : undefined;
  let reply;
  if (url.pathname === "/_gh/login/oauth/authorize") {
    reply = new Response(null, { status: 302, headers: { location: `${url.searchParams.get("redirect_uri")}?code=c&state=${url.searchParams.get("state")}` } });
  } else if (url.pathname.startsWith("/_gh/")) {
    let json = {};
    try { json = JSON.parse(body); } catch { /* no body */ }
    const data = github(req.method, url.pathname.slice(4), url.searchParams, json);
    if (data?.content && req.headers.accept?.includes("raw")) reply = new Response(Buffer.from(data.content, "base64"));
    else reply = new Response(JSON.stringify(data ?? { message: "Not Found" }), { status: data ? 200 : 404 });
  } else {
    const env = {
      GITHUB_CLIENT_ID: "id", GITHUB_CLIENT_SECRET: "secret", SESSION_SECRET: "s".repeat(32),
      GITHUB_API: `${origin}/_gh`, GITHUB_WEB: `${origin}/_gh`,
      ASSETS: { fetch: async (r) => asset(new URL(r.url).pathname) },
    };
    reply = await worker.fetch(new Request(url, { method: req.method, headers: req.headers, body }), env);
  }
  const headers = Object.fromEntries(reply.headers);
  if (reply.headers.getSetCookie().length) headers["set-cookie"] = reply.headers.getSetCookie();
  res.writeHead(reply.status, headers);
  res.end(Buffer.from(await reply.arrayBuffer()));
});
await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
origin = `http://127.0.0.1:${server.address().port}`;

/* ── helpers ── */
const browser = await chromium.launch();
async function openHome(size = { width: 1500, height: 950 }) {
  const context = await browser.newContext({ viewport: size });
  // nothing outside this machine is needed
  await context.route((url) => url.origin !== origin, (route) => route.abort());
  const page = await context.newPage();
  page.setDefaultTimeout(30000);
  page.errors = [];
  page.on("pageerror", (e) => page.errors.push(e.message));
  page.on("dialog", (d) => d.accept());
  await page.goto(`${origin}/app`);
  await newDocument(page).waitFor();
  return page;
}
const newDocument = (page) => page.getByRole("button", { name: "New document" });
const home = async (page) => {
  await page.getByRole("button", { name: "All documents" }).click();
  await newDocument(page).waitFor();
};
const recent = (page) => page.getByRole("region", { name: "Recent documents" });
const card = (page, name) => recent(page).getByRole("button", { name, exact: true });
/* an empty document in the editor */
async function open() {
  const page = await openHome();
  await newDocument(page).click();
  await editor(page).waitFor();
  return page;
}
const exportAs = async (page, format) => {
  await page.getByRole("button", { name: "Export", exact: true }).click();
  await page.getByRole("menuitem", { name: new RegExp(`^${format}`) }).click();
};
const until = async (what, check) => {
  for (let i = 0; i < 100; i++) {
    if (await check()) return;
    await new Promise((ok) => setTimeout(ok, 100));
  }
  throw new Error(`timed out waiting for ${what}`);
};
const openDesigner = async (page) => {
  await page.getByRole("button", { name: "Templates", exact: true }).click();
  await page.getByRole("button", { name: "Drag and drop" }).click();
};
const insertDiagram = async (page) => {
  await page.getByRole("button", { name: "Insert", exact: true }).click();
  await page.getByRole("menuitem", { name: "Diagram from md2arch" }).click();
};
const layers = (page) => page.getByRole("list", { name: "Layers" }).locator("li").allInnerTexts();
const editor = (page) => page.locator("#md-textarea");

const repositories = (page) => page.getByRole("region", { name: "Repositories" });
async function signIn(page) {
  await page.getByRole("button", { name: "Sign in with GitHub" }).click();
  await page.getByRole("dialog").getByLabel("sam/notes").check();
  await page.getByRole("button", { name: "Use selected" }).click();
  await repositories(page).getByRole("button", { name: "notes", exact: true }).click();
  await repositories(page).getByRole("button", { name: "docs", exact: true }).click();
}
async function openFile(page, name) {
  await repositories(page).getByRole("button", { name }).click();
  await editor(page).waitFor();
}
/* starts on the home page and ends in the editor, with docs/a.md */
async function signInAndOpen(page) {
  await signIn(page);
  await openFile(page, "a.md");
  await until("a.md to open", async () => (await editor(page).inputValue()) === "# From repo\n");
}

const tests = {
  "designer: one watermark, things under a box can be dragged, saved templates survive a reload": async () => {
    const page = await openHome();
    await openDesigner(page);
    for (let i = 0; i < 3; i++) await page.getByRole("button", { name: "Watermark", exact: true }).click();
    assert.deepEqual(await layers(page), ["Watermark: DRAFT"]);

    await page.getByRole("button", { name: "Text", exact: true }).click();
    await page.getByRole("button", { name: "Border box" }).click();
    const text = await page.getByTestId("el-text").last().boundingBox();
    await page.mouse.move(text.x + 10, text.y + 5);
    await page.mouse.down();
    await page.mouse.move(text.x + 80, text.y + 75, { steps: 6 });
    await page.mouse.up();
    const moved = await page.getByTestId("el-text").last().boundingBox();
    assert.ok(moved.x > text.x + 40 && moved.y > text.y + 40, "the text under the box did not move");

    await page.getByRole("dialog").locator('input[type=file]').setInputFiles({ name: "logo.png", mimeType: "image/png", buffer: PNG });
    await page.getByTestId("el-image").waitFor();
    await page.getByLabel("Template name").fill("Kept");
    await page.getByRole("button", { name: "Save template" }).click();
    await page.waitForTimeout(500);
    await page.reload();
    await page.getByRole("button", { name: "Edit", exact: true }).first().click();
    assert.equal(await page.getByLabel("Template name").inputValue(), "Kept");
    assert.equal((await layers(page)).length, 4);
    assert.deepEqual(page.errors, []);
  },

  "templates saved by an earlier version move over": async () => {
    const page = await openHome();
    await page.evaluate(() => localStorage.setItem("md2docs_custom_templates_v1", JSON.stringify({
      old: { id: "old", name: "From before", base: "boardroom", styles: {} },
    })));
    await page.goto(`${origin}/app?templates`);
    await page.reload();
    await page.getByText("From before").first().waitFor();
    await until("the old copy to go", () => page.evaluate(() => !localStorage.getItem("md2docs_custom_templates_v1")));
    await page.reload();
    await page.getByText("From before").first().waitFor();
  },

  "the file's own lines set the header, cover and template": async () => {
    const page = await open();
    await editor(page).fill("# Plain\n");
    await page.getByRole("button", { name: "Design", exact: true }).click();
    const chosen = () => page.getByRole("radiogroup", { name: "Template" }).getByRole("radio", { checked: true }).getAttribute("aria-label");
    await page.getByRole("button", { name: "Toggle editor panel" }).click();
    const usual = await chosen();
    await editor(page).fill("---\norganization: Acme Widgets\ntitle: Yearly Plan\ntemplate: Editorial\ncover: true\n---\n\n# Body\n");
    await until("the template to switch", async () => (await chosen()) === "Editorial");
    await page.getByText("Acme Widgets").first().waitFor();
    await page.locator(".cover-page").getByText("Yearly Plan").first().waitFor();
    await editor(page).fill("# Plain\n");
    await until("the template to return", async () => (await chosen()) === usual);
    assert.deepEqual(page.errors, []);
  },

  "problems are listed before a file is exported": async () => {
    const page = await open();
    await editor(page).fill("# Report\n\n![chart](missing.png)\n\n[see](#nowhere) and [top](#report)[^1]\n\n```mermaid\nnot a diagram\n```\n");
    await exportAs(page, "Word");
    const list = page.getByRole("list", { name: "Problems" });
    await list.waitFor();
    const text = (await list.getByRole("listitem").allInnerTexts()).join(" | ");
    for (const wanted of [/missing\.png/, /#nowhere/, /Footnote \[1\]/, /Diagram can't be drawn/]) assert.match(text, wanted);
    assert.doesNotMatch(text, /#report/);
    await list.getByRole("listitem").filter({ hasText: "#nowhere" }).getByRole("button", { name: "Show" }).click();
    await until("the link to be selected", () => editor(page).evaluate((el) => el.value.slice(el.selectionStart, el.selectionEnd) === "#nowhere"));
    await exportAs(page, "Word");
    const [file] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Export anyway" }).click()]);
    assert.match(file.suggestedFilename(), /\.docx$/);
  },

  "a save that fails says so": async () => {
    const page = await openHome();
    await page.evaluate(() => {
      IDBObjectStore.prototype.put = () => { throw new DOMException("full", "QuotaExceededError"); };
    });
    await openDesigner(page);
    await page.getByRole("button", { name: "Text", exact: true }).click();
    await page.getByLabel("Template name").fill("Too big");
    await page.getByRole("button", { name: "Save template" }).click();
    await page.getByRole("alert").getByText("your templates could not be saved").waitFor();
  },

  "documents are kept in this browser, each with its own design": async () => {
    const page = await openHome();
    await page.getByRole("heading", { name: "Write text. Send a finished document." }).waitFor();
    await newDocument(page).click();
    await editor(page).fill("# First plan\n\nHello.\n");
    await page.getByRole("button", { name: "Design", exact: true }).click();
    await page.getByRole("radio", { name: "Teal" }).click();
    await page.getByRole("radio", { name: "Landscape" }).click();
    await until("the name to follow the title", async () => (await page.getByLabel("File name").inputValue()) === "First plan");
    await page.waitForTimeout(500);
    await page.reload();
    const h1 = page.locator(".page-content-wrapper h1").first();
    const looks = async () => [await h1.evaluate((el) => getComputedStyle(el).color), await page.locator(".page-content-wrapper").first().evaluate((el) => el.offsetWidth > el.offsetHeight)];
    await h1.waitFor();
    assert.deepEqual(await looks(), ["rgb(15, 118, 110)", true]);

    // a second one starts plain, and is written until the very moment of leaving
    await home(page);
    await newDocument(page).click();
    await editor(page).fill("# Second plan\n");
    await home(page);
    await card(page, "Second plan").click();
    await h1.waitFor();
    assert.deepEqual(await looks(), ["rgb(15, 52, 96)", false]);
    await page.goBack();
    await card(page, "First plan").click();
    await h1.waitFor();
    assert.deepEqual(await looks(), ["rgb(15, 118, 110)", true]);

    // an empty one leaves no trace; copies, new names and deleting
    await home(page);
    await newDocument(page).click();
    await editor(page).waitFor();
    await home(page);
    assert.equal(await recent(page).getByRole("listitem").count(), 2);
    const menu = async (name, item) => {
      await recent(page).getByRole("listitem").filter({ has: page.getByRole("button", { name, exact: true }) }).hover();
      await page.getByRole("button", { name: `Options for ${name}`, exact: true }).click();
      await page.getByRole("menuitem", { name: item }).click();
    };
    await menu("First plan", "Make a copy");
    await menu("First plan copy", "Rename");
    await page.getByLabel("New name").fill("Third plan");
    await page.keyboard.press("Enter");
    await menu("Second plan", "Delete");
    await card(page, "Third plan").waitFor();
    await page.reload();
    await card(page, "Third plan").waitFor();
    assert.equal(await card(page, "Second plan").count(), 0);
    assert.equal(await recent(page).getByRole("listitem").count(), 2);
    assert.deepEqual(page.errors, []);
  },

  "nothing is lost when the page is reloaded this very moment": async () => {
    const page = await open();
    await editor(page).fill("# Draft\n");
    await until("the first save", async () => (await page.getByLabel("File name").inputValue()) === "Draft");
    for (const words of ["one", "two", "three"]) {
      await editor(page).fill(`# Draft\n\n${words}\n`);
      await page.reload();
      await editor(page).waitFor();
      assert.equal(await editor(page).inputValue(), `# Draft\n\n${words}\n`);
    }
    await home(page);
    await recent(page).getByRole("listitem").hover();
    await page.getByRole("button", { name: "Options for Draft" }).click();
    await page.getByRole("menuitem", { name: "Delete" }).click();
    await page.reload();
    await page.getByRole("heading", { name: "Write text. Send a finished document." }).waitFor();
    assert.deepEqual(page.errors, []);
  },

  "a file's own settings follow the design panel, and stay after opening it again": async () => {
    const page = await openHome();
    await page.getByRole("button", { name: /^Runbook/ }).click();
    const h1 = page.locator(".page-content-wrapper h1").first();
    await h1.waitFor();
    await page.getByRole("button", { name: "Design", exact: true }).click();
    await page.getByRole("radio", { name: "Boardroom" }).click();
    await until("the line in the file", async () => /^---\ntemplate: Boardroom\n---/.test(await editor(page).inputValue()));
    await page.getByRole("radio", { name: "Violet" }).click();
    await home(page);
    await card(page, "Refund runbook").click();
    await h1.waitFor();
    assert.equal(await h1.evaluate((el) => getComputedStyle(el).color), "rgb(116, 67, 230)");
    assert.deepEqual(page.errors, []);
  },

  "a click on the page changes all of a kind, or just that one": async () => {
    const page = await open();
    await editor(page).fill("# Top\n\n## One\n\n## Two\n\nWords.\n");
    const colour = (n) => page.locator(".page-content-wrapper h2").nth(n).evaluate((el) => getComputedStyle(el).color);
    const size = (n) => page.locator(".page-content-wrapper h2").nth(n).evaluate((el) => el.style.fontSize);
    await page.locator(".page-content-wrapper h2").first().click();
    const bar = page.getByRole("toolbar", { name: "Change the look" });
    await bar.getByLabel("Size").selectOption("20");
    assert.deepEqual([await size(0), await size(1)], ["20pt", "20pt"]);
    await bar.getByLabel("Change", { exact: true }).selectOption("one");
    await bar.getByLabel("Colour").fill("#ff0000");
    await until("the first to turn red", async () => (await colour(0)) === "rgb(255, 0, 0)");
    assert.notEqual(await colour(1), "rgb(255, 0, 0)");
    await bar.getByRole("button", { name: "Undo the changes of this one" }).click();
    await until("the colour to return", async () => (await colour(0)) === (await colour(1)));
    await page.keyboard.press("Escape");
    assert.equal(await bar.count(), 0);
    assert.deepEqual(page.errors, []);
  },

  "Ctrl K finds words in documents, and starts new ones": async () => {
    const page = await open();
    await editor(page).fill("# Garden\n\nThe tomatoes need water.\n");
    await page.keyboard.press("Control+k");
    await page.getByRole("combobox", { name: "Search" }).fill("Kitchen list");
    await page.getByRole("option", { name: /New document called/ }).click();
    await until("the new document", async () => (await editor(page).inputValue()) === "# Kitchen list\n\n");
    await page.keyboard.press("Control+k");
    await page.getByRole("combobox", { name: "Search" }).fill("tomatoes");
    await page.getByRole("option", { name: /Garden/ }).waitFor();
    await page.keyboard.press("Enter");
    await until("the first to open", async () => /tomatoes/.test(await editor(page).inputValue()));
    assert.deepEqual(page.errors, []);
  },

  "files are opened from the home page, a Word file as a design": async () => {
    const page = await openHome();
    const file = (name, text) => ({ name, mimeType: "text/markdown", buffer: Buffer.from(text) });
    const input = page.locator('main input[type="file"]');
    await input.setInputFiles([file("b.md", "# B"), file("a.md", "# A")]);
    await until("both as one", async () => /# A[\s\S]*# B/.test(await editor(page).inputValue()));
    const [word] = await Promise.all([page.waitForEvent("download"), exportAs(page, "Word")]);
    await home(page);
    await input.setInputFiles({ name: "house.docx", mimeType: "application/octet-stream", buffer: readFileSync(await word.path()) });
    await until("a document in that design", async () => /# Document title/.test(await editor(page).inputValue()));
    await page.getByRole("button", { name: "Design", exact: true }).click();
    await page.getByRole("radio", { name: "house", checked: true }).waitFor();
    assert.deepEqual(page.errors, []);
  },

  "on a phone the text and the page take turns": async () => {
    const page = await openHome({ width: 390, height: 844 });
    await newDocument(page).click();
    await editor(page).fill("# On the way\n");
    await page.getByRole("button", { name: "Page", exact: true }).click();
    await page.locator(".page-content-wrapper h1").waitFor();
    assert.equal(await editor(page).isVisible(), false);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "nothing sticks out");
    // exporting works from the text side as well
    await page.getByRole("button", { name: "Text", exact: true }).click();
    const [file] = await Promise.all([page.waitForEvent("download"), exportAs(page, "Word")]);
    assert.equal(file.suggestedFilename(), "On the way.docx");
    await home(page);
    await card(page, "On the way").waitFor();
    assert.deepEqual(page.errors, []);
  },

  "GitHub: drafts survive a reload, push as one commit, and go on sign out": async () => {
    resetGitHub();
    const page = await openHome();
    await signInAndOpen(page);
    await editor(page).fill("# Edited A\n");
    await home(page);
    await openFile(page, "b.md");
    await until("b.md to open", async () => (await editor(page).inputValue()) === "# Second\n");
    await editor(page).fill("# Edited B\n");
    await page.waitForTimeout(500);
    await page.reload();
    await until("the draft to return", async () => (await editor(page).inputValue()) === "# Edited B\n");

    await page.getByRole("button", { name: "Commit", exact: true }).click();
    const first = page.getByRole("button", { name: "notes/docs/a.md" });
    await first.click();
    const changes = page.getByRole("group", { name: "Changes in docs/a.md" });
    await changes.getByText("# From repo").waitFor();
    await changes.getByText("# Edited A").waitFor();
    await page.getByRole("button", { name: "Push to GitHub" }).click();
    await page.getByText("Pushed to GitHub.").waitFor();
    assert.deepEqual(commits, [["docs/a.md", "docs/b.md"]]);
    assert.equal(files["docs/a.md"], "# Edited A\n");

    await home(page);
    await card(page, "Edited A").waitFor();
    await card(page, "Edited B").waitFor();
    await page.getByRole("button", { name: "Sign out sam" }).click();
    await page.getByRole("button", { name: "Sign in with GitHub" }).waitFor();
    // nothing of the repository is left in this browser
    assert.equal(await recent(page).count(), 0);
    await page.reload();
    await page.getByRole("button", { name: "Sign in with GitHub" }).waitFor();
    assert.equal(await recent(page).count(), 0);
    assert.deepEqual(page.errors, []);
  },

  "a pasted picture is shown, kept and pushed with its document": async () => {
    resetGitHub();
    const page = await openHome();
    await signInAndOpen(page);
    await editor(page).fill("# Shot\n");
    await editor(page).evaluate(async (el) => {
      const canvas = Object.assign(document.createElement("canvas"), { width: 2400, height: 600 });
      canvas.getContext("2d").fillRect(0, 0, 2400, 600);
      const png = await new Promise((ok) => canvas.toBlob(ok, "image/png"));
      const data = new DataTransfer();
      data.items.add(new File([png], "image.png", { type: "image/png" }));
      el.setSelectionRange(el.value.length, el.value.length);
      el.dispatchEvent(new ClipboardEvent("paste", { clipboardData: data, bubbles: true, cancelable: true }));
    });
    await until("the link", async () => /!\[screenshot\]\(images\/pasted-[0-9a-f]{12}\.png\)/.test(await editor(page).inputValue()));
    const width = () => page.evaluate(() => document.querySelector('.page-content-wrapper img[src^="data:image/png"]')?.naturalWidth);
    await until("the picture in the preview", async () => (await width()) === 1600);
    await page.waitForTimeout(500);
    await page.reload();
    await until("the picture after a reload", async () => (await width()) === 1600);

    const [word] = await Promise.all([page.waitForEvent("download"), exportAs(page, "Word")]);
    const docx = await JSZip.loadAsync(readFileSync(await word.path()));
    assert.ok(Object.keys(docx.files).some((f) => /^word\/media\/.+\.png$/.test(f)), "the picture is inside the Word file");

    await page.getByRole("button", { name: "Commit", exact: true }).click();
    await page.getByRole("button", { name: "Push to GitHub" }).click();
    await page.getByText("Pushed to GitHub.").waitFor();
    assert.equal(commits[0].length, 2);
    assert.match(commits[0][1], /^docs\/images\/pasted-[0-9a-f]{12}\.png$/);
    assert.deepEqual(page.errors, []);
  },

  "GitHub: a folder opens as one document, drafts and all, without changing files": async () => {
    resetGitHub();
    const page = await openHome();
    await signInAndOpen(page);
    await editor(page).fill("---\norganization: Acme Widgets\n---\n\n# Draft A\n");
    await page.waitForTimeout(400);
    await home(page);
    await repositories(page).getByRole("button", { name: "Combine all of docs into one document" }).click();
    await page.getByText("Combined 2 files.").waitFor();
    const text = await editor(page).inputValue();
    assert.match(text, /^---\norganization: Acme Widgets\n---\n\n# Draft A\n\n<!-- pagebreak -->\n\n# Second$/);
    await editor(page).fill("# Scratch\n");
    await page.getByRole("button", { name: "Commit", exact: true }).click();
    await page.getByRole("button", { name: "Push to GitHub" }).click();
    await page.getByText("Pushed to GitHub.").waitFor();
    assert.deepEqual(commits, [["docs/a.md"]]);
    assert.match(files["docs/a.md"], /# Draft A/);
    assert.deepEqual(page.errors, []);
  },

  "GitHub: an earlier version can be read and restored as a draft": async () => {
    resetGitHub();
    const page = await openHome();
    await signInAndOpen(page);
    await page.getByRole("button", { name: "File history" }).click();
    const dialog = page.getByRole("dialog");
    await dialog.getByRole("button", { name: /First draft/ }).click();
    await dialog.getByText("# As it was").waitFor();
    assert.equal(commits.length, 0);
    await dialog.getByRole("button", { name: "Restore this version" }).click();
    await until("the old text", async () => (await editor(page).inputValue()) === "# As it was\n");
    assert.equal(files["docs/a.md"], "# From repo\n");
    await page.getByRole("button", { name: "Commit", exact: true }).click();
    await page.getByRole("button", { name: "Push to GitHub" }).click();
    await page.getByText("Pushed to GitHub.").waitFor();
    assert.equal(files["docs/a.md"], "# As it was\n");
    assert.deepEqual(page.errors, []);
  },

  "GitHub: a link opens its file, and a diagram of md2arch goes into it": async () => {
    resetGitHub();
    files["docs/architecture/shop.md"] = "# Shop\n";
    files["docs/architecture/shop.checkout.svg"] = '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600"><rect width="800" height="600" fill="red"/></svg>';
    const page = await openHome();
    await signInAndOpen(page);
    await page.goto(`${origin}/app?repo=sam/notes&file=docs/b.md&x=1`);
    await until("b.md to open", async () => (await editor(page).inputValue()) === "# Second\n");
    assert.equal(new URL(page.url()).search, "?x=1&doc=github");
    await editor(page).fill("---\napp: md2docs\n---\n# Second\n");
    await editor(page).evaluate((el) => el.setSelectionRange(0, 0));
    await insertDiagram(page);
    await page.getByRole("list", { name: "Diagrams" }).getByRole("button", { name: /Checkout/ }).click();
    assert.equal(await editor(page).inputValue(), '---\napp: md2docs\n---\n\n![Checkout](architecture/shop.checkout.svg "md2arch")\n\n# Second\n');
    const shown = page.locator('.page-content-wrapper img[alt="Checkout"]').first();
    await until("the diagram to load", () => shown.evaluate((img) => img.complete && img.naturalWidth === 800 && img.clientHeight > 300));
    await shown.click();
    const edit = new URL(await page.getByRole("link", { name: "Edit in md2arch" }).getAttribute("href"));
    assert.equal(edit.search, "?repo=sam%2Fnotes&file=docs%2Farchitecture%2Fshop.md&branch=main&picture=shop.checkout.svg");
    await page.goto(`${origin}/app?repo=sam/gone&file=a.md`);
    await page.getByText("no access to sam/gone").waitFor();
    await until("the open file to stay", async () => (await editor(page).inputValue()).startsWith("---\napp: md2docs"));
    assert.deepEqual(page.errors, []);
  },

  "GitHub: a new document starts in a repository, with a diagram in it": async () => {
    resetGitHub();
    files["docs/architecture/shop.md"] = "# Shop\n";
    files["docs/architecture/shop.checkout.svg"] = '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600"><rect width="800" height="600" fill="red"/></svg>';
    const page = await openHome();
    await signInAndOpen(page);
    const picture = '![Checkout](architecture/shop.checkout.svg "md2arch")';
    await page.goto(`${origin}/app?repo=sam/notes&diagram=docs/architecture/shop.checkout.svg`);
    await until("the document", async () => (await editor(page).inputValue()) === `# Checkout\n\n${picture}\n`);
    assert.equal(new URL(page.url()).search, "?doc=github");
    await page.getByRole("button", { name: "Commit", exact: true }).click();
    await page.getByRole("button", { name: /push/i }).last().click();
    await until("the push", () => files["docs/checkout.md"] === `# Checkout\n\n${picture}\n`);

    // a repository asked for without a diagram gives one empty document, however often
    for (let i = 0; i < 2; i++) {
      await page.goto(`${origin}/app?repo=sam/notes`);
      await until("an empty document", async () => (await editor(page).inputValue()) === "" && await page.getByText("document.md").count() > 0);
    }
    assert.equal(await page.getByText("document-2.md").count(), 0);
    await page.getByRole("button", { name: "Commit", exact: true }).click();
    await page.getByRole("button", { name: "Discard docs/document.md" }).click();
    await until("the new file to go", async () => await page.getByText("document.md").count() === 0);
    await page.keyboard.press("Escape");

    // a document of no repository gets a place when its first diagram goes in
    await home(page);
    await newDocument(page).click();
    await editor(page).fill("# Mine\n");
    await insertDiagram(page);
    await page.getByRole("list", { name: "Diagrams" }).getByRole("button", { name: /Checkout/ }).click();
    await until("the diagram", async () => (await editor(page).inputValue()).includes(picture));
    assert.match(await editor(page).inputValue(), /# Mine/);
    await page.locator('.page-content-wrapper img[alt="Checkout"]').first().waitFor();
    assert.deepEqual(page.errors, []);
  },

  "the insert menu adds a drawing, and opens the example for clients": async () => {
    const page = await open();
    await editor(page).fill("# Mine\n\n");
    await page.getByRole("button", { name: /^Insert/ }).click();
    await page.getByRole("menuitem", { name: "Architecture diagram" }).click();
    await page.locator(".page-content-wrapper [data-arch] svg").first().waitFor();
    await page.getByRole("button", { name: /^Insert/ }).click();
    await page.getByRole("menuitem", { name: /client proposal/ }).click();
    await page.locator(".page-content-wrapper", { hasText: "Approvals needed" }).first().waitFor();
    const { width, height } = await page.locator(".page-content-wrapper").first().boundingBox();
    assert.ok(width > height, "its pages lie on their side");
    assert.deepEqual(page.errors, []);
  },

  "the front page can be read without JavaScript, and leads to the editor": async () => {
    const html = await (await fetch(`${origin}/`)).text();
    assert.match(html, /<h1[^>]*>Write Markdown/);
    assert.match(html, /<a href="https:\/\/profile\.cybertechmind\.com"/);
    assert.match(html, /<link rel="canonical" href="https:\/\/md2docs\.cybertechmind\.com\/?"/);
    assert.match(await (await fetch(`${origin}/robots.txt`)).text(), /^Sitemap: /m);
    assert.match(await (await fetch(`${origin}/sitemap.xml`)).text(), /<urlset/);

    const page = await openHome();
    const front = page.getByRole("heading", { level: 1, name: /Write Markdown/ });
    await page.goto(`${origin}/`);
    await page.getByRole("button", { name: "Open app" }).click();
    await newDocument(page).waitFor();
    assert.equal(new URL(page.url()).pathname, "/app");
    await page.goBack();
    await front.waitFor();
    await page.goForward();
    await newDocument(page).waitFor();
    await page.reload();
    await newDocument(page).waitFor();
    // the old address, and one that is not a share link after all
    await page.goto(`${origin}/dashboard`);
    await newDocument(page).waitFor();
    await page.goto(`${origin}/#share=nonsense`);
    await front.waitFor();
    assert.deepEqual(page.errors, []);
  },

  "the page is never empty while it loads, and starts again after a half-finished release": async () => {
    const context = await browser.newContext({ colorScheme: "dark" });
    const page = await context.newPage();
    // the scripts take their time: something stands there already, in the right colours
    let let_go;
    const held = new Promise((r) => { let_go = r; });
    await page.route("**/_next/**/*.js", async (route) => { await held; await route.continue(); });
    await page.goto(`${origin}/app`, { waitUntil: "commit" });
    await page.getByRole("status", { name: "Loading md2docs" }).waitFor();
    assert.equal(await page.evaluate(() => getComputedStyle(document.querySelector(".app-loading")).backgroundColor), "rgb(9, 9, 11)");
    let_go();
    await newDocument(page).waitFor();

    // twice, every script is answered with a web page
    await page.unroute("**/_next/**/*.js");
    let loads = 0;
    page.on("request", (r) => { if (r.isNavigationRequest()) loads++; });
    await page.route("**/_next/**/*.js", (route) => (loads <= 2 ? route.fulfill({ contentType: "text/html", body: "<!DOCTYPE html><p>not here</p>" }) : route.continue()));
    await page.reload();
    await newDocument(page).waitFor();
    assert.equal(loads, 3);
    await until("the counter to go", () => page.evaluate(() => !sessionStorage.getItem("md2docs_start")));
    await context.close();
  },

  "what was written on the front page goes on in the editor, with its design": async () => {
    const page = await openHome();
    await page.goto(`${origin}/`);
    await page.getByRole("textbox", { name: /proposal\.md/ }).fill("---\ntemplate: editorial\n---\n# From the front page\n");
    await page.getByRole("button", { name: "Blueprint", exact: true }).click();
    await page.getByRole("button", { name: /Open in the editor/ }).click();
    await page.locator(".page-content-wrapper").getByText("From the front page").waitFor();
    assert.equal(await editor(page).inputValue(), "---\ntemplate: blueprint\n---\n# From the front page\n");
    assert.equal(await page.locator(".page-content-wrapper").first().evaluate((el) => getComputedStyle(el).backgroundColor), "rgb(11, 42, 94)");
    assert.deepEqual(page.errors, []);
  },

  "a share link opens the document, not the front page": async () => {
    const page = await openHome();
    const token = `p.${deflateRawSync(JSON.stringify({ m: "# Shared words\n", n: "note" })).toString("base64url")}`;
    await page.addInitScript(() => {
      window.flashed = false;
      const look = () => {
        const h1 = document.querySelector(".front-page h1");
        if (h1 && getComputedStyle(h1).visibility === "visible") window.flashed = true;
        requestAnimationFrame(look);
      };
      look();
    });
    await page.goto(`${origin}/#share=${token}`);
    await page.getByRole("heading", { name: "Shared words" }).first().waitFor();
    assert.equal(await page.evaluate(() => window.flashed), false);
    // the same when the link is opened from the front page
    await page.goto(`${origin}/`);
    await page.getByRole("heading", { level: 1, name: /Write Markdown/ }).waitFor();
    await page.evaluate((t) => { window.location.hash = `share=${t}`; }, token);
    await page.getByRole("heading", { name: "Shared words" }).first().waitFor();
    assert.deepEqual(page.errors, []);
  },

  "GitHub: a file changed by someone else is not overwritten": async () => {
    resetGitHub();
    const page = await openHome();
    await signInAndOpen(page);
    await editor(page).fill("# Mine\n");
    files["docs/a.md"] = "# Theirs\n";
    await page.getByRole("button", { name: "Commit", exact: true }).click();
    await page.getByRole("button", { name: "Push to GitHub" }).click();
    await page.getByRole("dialog").getByRole("alert").getByText("changed on GitHub").waitFor();
    assert.equal(files["docs/a.md"], "# Theirs\n");
    assert.equal(commits.length, 0);
  },
};

let failed = 0;
// `node test/ui.mjs GitHub` runs the tests with that word in their name, "!GitHub" the others
const [, not, word] = (process.argv[2] || "").match(/^(!?)(.*)$/);
for (const [name, run] of Object.entries(tests)) {
  if (word && name.includes(word) === Boolean(not)) continue;
  try {
    await run();
    console.log(`ok - ${name}`);
  } catch (err) {
    failed++;
    console.error(`not ok - ${name}\n${err.message}`);
  }
}
await browser.close();
server.close();
process.exit(failed ? 1 : 0);
