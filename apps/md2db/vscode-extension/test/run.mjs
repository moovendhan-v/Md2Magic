/** Starts a real VS Code with the built extension and runs suite.cjs in it. On Linux it needs a display: `xvfb-run -a npm run vscode:test`. */
import { execFileSync } from "node:child_process";
import { appendFile, cp, mkdtemp, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { runTests } from "@vscode/test-electron";

const extension = path.join(import.meta.dirname, "..");
// A repository of its own, with two versions of the file.
const folder = await mkdtemp(path.join(tmpdir(), "md2db-"));
const git = (...args) => execFileSync("git", ["-c", "user.name=Ada", "-c", "user.email=ada@example.com", ...args], { cwd: folder });
await cp(path.join(extension, "sample"), folder, { recursive: true });
await writeFile(path.join(folder, "other.sql"), "SELECT 1;\n");
git("init", "-q");
git("add", ".");
git("commit", "-qm", "Shop: first version");
await appendFile(path.join(folder, "shop.dbml"), "\nTable parcels {\n  id bigint [pk]\n  order_id bigint [ref: > orders.id]\n}\n");
git("commit", "-qam", "Parcels");

const { MD2_VSCODE_ARGS: more = "" } = process.env;
await runTests({
  extensionDevelopmentPath: extension,
  extensionTestsPath: path.join(extension, "test/suite.cjs"),
  cachePath: path.join(extension, ".vscode-test"),
  launchArgs: [folder, "--disable-extensions", "--disable-workspace-trust", ...more.split(" ").filter(Boolean)],
});
