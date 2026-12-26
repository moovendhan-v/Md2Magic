/** Starts a real VS Code with the built extension and runs suite.cjs in it. On Linux it needs a display: `xvfb-run -a npm run vscode:test`. */
import { execFileSync } from "node:child_process";
import { appendFile, cp, mkdtemp, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { runTests } from "@vscode/test-electron";

const extension = path.join(import.meta.dirname, "..");
// A repository of its own, with two versions of a file.
const folder = await mkdtemp(path.join(tmpdir(), "md2magic-"));
const git = (...args) => execFileSync("git", ["-c", "user.name=Ada", "-c", "user.email=ada@example.com", ...args], { cwd: folder });
await cp(path.join(extension, "sample"), folder, { recursive: true });
git("init", "-q");
git("add", ".");
git("commit", "-qm", "Shop: first version");
git("remote", "add", "origin", "https://github.com/ada/shop.git");
await appendFile(path.join(folder, "shop.md"), "\n## Later\n\nPay by invoice.\n");
git("commit", "-qam", "Shop: what comes later");
// The voice that someone saved for it, as `git fetch` brings it.
await writeFile(path.join(folder, ".git/voice"), "a voice");
const voice = `${git("hash-object", "-w", ".git/voice")}`.trim();
const tree = `${execFileSync("git", ["mktree"], { cwd: folder, input: `100644 blob ${voice}\tshop.md.voice\n` })}`.trim();
git("update-ref", "refs/remotes/origin/md2magic-voice", `${git("commit-tree", tree, "-m", "Voices")}`.trim());
await runTests({
  extensionDevelopmentPath: extension,
  extensionTestsPath: path.join(extension, "test/suite.cjs"),
  cachePath: path.join(extension, ".vscode-test"),
  launchArgs: [folder, "--disable-extensions", "--disable-workspace-trust"],
});
