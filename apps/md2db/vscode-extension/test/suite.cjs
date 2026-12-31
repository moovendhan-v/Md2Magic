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
  const uri = vscode.Uri.joinPath(folder, "shop.dbml");
  const { onMessage, onAnswer, isShown, files } = await vscode.extensions.getExtension("moovendhan-the-cybertechmind.md2db").activate();
  // Its icon in the sidebar lists the files.
  await vscode.commands.executeCommand("md2db.files.focus");
  assert.deepEqual((await files()).map((u) => u.path.split("/").pop()), ["old.sql", "shop.dbml"]);
  const said = [];
  onMessage((m) => said.push(m));
  const answers = [];
  onAnswer((m) => answers.push(m));
  const shown = (what, check) => until(what, () => { const m = said.findLast((x) => x.type === "shown"); return m && check(m) && m; }).catch((e) => { throw new Error(`${e.message}. Last: ${JSON.stringify(said.at(-1))}`); });
  const asks = (what) => said.filter((m) => m.type === "ask" && m.what === what);
  const answerTo = (ask) => until(`the answer to ${JSON.stringify(ask)}`, () => answers.find((m) => m.type === "answer" && m.id === ask.id));

  // The button is only there for a file that describes a database.
  await vscode.window.showTextDocument(vscode.Uri.joinPath(folder, "other.sql"));
  await until("no button", () => isShown() === false);
  await vscode.window.showTextDocument(uri);
  await until("the button", () => isShown() === true);
  assert.equal(vscode.window.activeTextEditor.document.languageId, "dbml");

  // It opens with both versions.
  await vscode.commands.executeCommand("md2db.open", uri);
  await shown("the title", (m) => m.title === "Shop");
  assert.equal(vscode.window.tabGroups.activeTabGroup.activeTab.input.viewType, "md2db.file");
  const list = (await answerTo(await until("the versions", () => asks("versions")[0]))).value;
  assert.deepEqual(list.map((v) => v.title), ["Parcels", "Shop: first version"]);
  await until("the first version", () => asks("text").find((m) => m.version === list[1].id));

  // What is typed is on the page before it is saved, and is a version of its own.
  await vscode.commands.executeCommand("md2db.text", uri);
  const editor = await until("the text", () => vscode.window.visibleTextEditors.find((e) => e.document.uri.path === uri.path));
  const lineOf = (text) => editor.document.getText().split("\n").findIndex((l) => l.includes(text));
  const replace = (from, to) => editor.edit((e) => { const n = lineOf(from); const at = editor.document.lineAt(n).text.indexOf(from); e.replace(new vscode.Range(n, at, n, at + from.length), to); });
  await replace('Project "Shop"', 'Project "Corner shop"');
  await shown("the new title", (m) => m.title === "Corner shop" && !m.error);
  await until("what is not committed", () => answers.findLast((m) => Array.isArray(m.value))?.value[0].id === "now");

  // A mistake is named with its line, and the last page that could be read stays.
  await replace("Table orders {", "Table orders");
  const wrong = await shown("the mistake", (m) => m.error);
  assert.equal(wrong.title, "Corner shop");
  assert.match(wrong.error, /^Line \d+\./);
  await replace("Table orders", "Table orders {");
  await shown("no mistake", (m) => !m.error);

  // SQL needs a part that is only loaded for it.
  await vscode.commands.executeCommand("md2db.open", vscode.Uri.joinPath(folder, "old.sql"));
  await shown("the tables of the SQL", (m) => m.title === "old.sql");

  if (process.env.MD2_WAIT) await new Promise((r) => setTimeout(r, Number(process.env.MD2_WAIT)));
  await vscode.commands.executeCommand("workbench.action.closeAllEditors");
};
