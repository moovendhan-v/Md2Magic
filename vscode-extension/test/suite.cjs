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
  const uri = vscode.Uri.joinPath(folder, "shop.md");
  const { onMessage, onAnswer, files } = await vscode.extensions.getExtension("moovendhan-the-cybertechmind.md2magic").activate();
  // Its icon in the sidebar lists the files.
  await vscode.commands.executeCommand("md2magic.files.focus");
  assert.deepEqual((await files()).map((u) => u.path.split("/").pop()), ["runbook.md", "shop.md"]);
  const said = [];
  onMessage((m) => said.push(m));
  const answers = [];
  onAnswer((m) => answers.push(m));
  const shown = (topics) => until(`${topics} topics`, () => said.findLast((m) => m.type === "shown")?.topics === topics);
  const active = () => vscode.window.tabGroups.activeTabGroup.activeTab;

  // It opens in place of the text, with its topics.
  await vscode.commands.executeCommand("md2magic.open", uri);
  await shown(6);
  assert.equal(active().input.viewType, "md2magic.file");
  assert.equal(active().label, "shop.md");
  // The page has asked for the text, for the versions, and for the text before the last commit.
  const asks = () => said.filter((m) => m.type === "ask").map((m) => m.url);
  await until("the versions", () => asks().some((u) => u.startsWith("/api/repos/ada/shop/versions?")));
  await until("the text before", () => asks().some((u) => /\/file\?.*version=[0-9a-f]{40}/.test(u)));
  // And for the voice that was saved with it.
  const voice = await until("the voice", () => {
    const ask = said.find((m) => m.type === "ask" && m.url.includes("/voice?"));
    return ask && answers.find((m) => m.type === "answer" && m.id === ask.id);
  }).catch((e) => { throw new Error(`${e.message}. Asked: ${asks()}. Answered: ${JSON.stringify(answers.map((m) => [m.type, m.id, m.status]))}`); });
  assert.equal(voice.status, 200);
  assert.equal(Buffer.from(voice.data).toString(), "a voice");

  // What is typed is on the page, before it is saved.
  await vscode.commands.executeCommand("md2magic.text", uri);
  const editor = await until("the text", () => vscode.window.visibleTextEditors.find((e) => e.document.uri.path === uri.path));
  const lists = asks().filter((u) => u.includes("/versions?")).length;
  await editor.edit((e) => e.insert(new vscode.Position(editor.document.lineCount, 0), "\n## New\n\nWritten now.\n"));
  await shown(7);
  // It differs from the last commit now, so the versions are asked for again.
  await until("the new versions", () => asks().filter((u) => u.includes("/versions?")).length > lists);

  // Without the text open, and for a file without a repository of its own kind.
  await vscode.commands.executeCommand("md2magic.open", vscode.Uri.joinPath(folder, "runbook.md"));
  await shown(1);
  await vscode.commands.executeCommand("workbench.action.revertAndCloseActiveEditor");
};
