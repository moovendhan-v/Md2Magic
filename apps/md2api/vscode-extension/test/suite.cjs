// Runs inside VS Code, see run.mjs.
const assert = require("node:assert/strict");
const vscode = require("vscode");

async function until(what, check, ms = 30_000) {
  for (const end = Date.now() + ms; Date.now() < end; await new Promise((r) => setTimeout(r, 100))) {
    const found = await check();
    if (found) return found;
  }
  throw new Error(`Waited too long for ${what}`);
}

exports.run = async () => {
  const folder = vscode.workspace.workspaceFolders[0].uri;
  const uri = vscode.Uri.joinPath(folder, "openapi.yaml");
  const { onMessage, onAnswer, isShown, send, files } = await vscode.extensions.getExtension("moovendhan-the-cybertechmind.md2api").activate();
  // Its icon in the sidebar lists the files.
  await vscode.commands.executeCommand("md2api.files.focus");
  assert.deepEqual((await files()).map((u) => u.path.split("/").pop()), ["openapi.yaml"]);
  const said = [];
  onMessage((m) => said.push(m));
  const answers = [];
  onAnswer((m) => answers.push(m));
  const shown = (what, check) => until(what, () => { const m = said.findLast((x) => x.type === "shown"); return m && check(m) && m; }).catch((e) => { throw new Error(`${e.message}. Last: ${JSON.stringify(said.at(-1))}`); });
  const asks = (what) => said.filter((m) => m.type === "ask" && m.what === what);
  const answerTo = (ask) => until(`the answer to ${JSON.stringify(ask)}`, () => answers.find((m) => m.type === "answer" && m.id === ask.id));

  // The button is only there for a file that is an API.
  await vscode.window.showTextDocument(vscode.Uri.joinPath(folder, "other.yaml"));
  await until("no button", () => isShown() === false);
  await vscode.window.showTextDocument(uri);
  await until("the button", () => isShown() === true);

  // It opens with the file beside it and both versions.
  await vscode.commands.executeCommand("md2api.open", uri);
  await shown("the title", (m) => m.title === "Parcels");
  assert.equal(vscode.window.tabGroups.activeTabGroup.activeTab.input.viewType, "md2api.file");
  const beside = await until("the file beside it", () => asks("text").find((m) => m.path === "models/parcel.yaml" && !m.version));
  assert.match((await answerTo(beside)).value, /delivered/);
  const list = (await answerTo(await until("the versions", () => asks("versions")[0]))).value;
  assert.deepEqual(list.map((v) => v.title), ["Create parcels", "Parcels: first version"]);
  await until("the first version", () => asks("text").find((m) => m.version === list[1].id));

  // What is typed is on the page before it is saved, and is a version of its own.
  await vscode.commands.executeCommand("md2api.text", uri);
  const editor = await until("the text", () => vscode.window.visibleTextEditors.find((e) => e.document.uri.path === uri.path));
  const lineOf = (text) => editor.document.getText().split("\n").findIndex((l) => l.includes(text));
  const replace = (from, to) => editor.edit((e) => { const n = lineOf(from); const at = editor.document.lineAt(n).text.indexOf(from); e.replace(new vscode.Range(n, at, n, at + from.length), to); });
  await replace("title: Parcels", "title: Parcels and letters");
  await shown("the new title", (m) => m.title === "Parcels and letters" && !m.error);
  await until("what is not committed", () => answers.findLast((m) => Array.isArray(m.value))?.value[0].id === "now");

  // A mistake is named with its line, and the last page that could be read stays.
  await replace("version: 1.0.0", "version: [1.0.0");
  const wrong = await shown("the mistake", (m) => m.error);
  assert.equal(wrong.title, "Parcels and letters");
  assert.match(wrong.error, /^Line \d+\./);
  await replace("version: [1.0.0", "version: 1.0.0");
  await shown("no mistake", (m) => !m.error);

  // VS Code sends what the page asks for, also to a server that allows no other website.
  const got = [];
  let head;
  await send({ url: `${process.env.MD2_SERVER}/parcels?limit=2`, method: "POST", headers: [["X-Api-Key", "k"], ["Cookie", "a=b"], ["Content-Type", "text/plain"]], body: new TextEncoder().encode("hi") }, new AbortController().signal, (h) => (head = h), (p) => p && got.push(p));
  assert.equal(head.status, 200);
  assert.ok(head.headers.some(([k, v]) => k === "x-asked" && v === "POST"));
  assert.deepEqual(JSON.parse(Buffer.concat(got).toString()), { path: "/parcels?limit=2", key: "k", cookie: "a=b", body: "hi" });
  await assert.rejects(send({ url: "http://127.0.0.1:1/", method: "GET", headers: [] }, new AbortController().signal, () => {}, () => {}), /Nobody answers at 127\.0\.0\.1:1/);
  await assert.rejects(send({ url: "file:///etc/passwd", method: "GET", headers: [] }, new AbortController().signal, () => {}, () => {}), /Only http/);

  if (process.env.MD2_WAIT) await new Promise((r) => setTimeout(r, Number(process.env.MD2_WAIT)));
  await vscode.commands.executeCommand("workbench.action.revertAndCloseActiveEditor");
};
