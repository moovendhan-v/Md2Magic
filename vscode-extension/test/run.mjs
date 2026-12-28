/** Starts a real VS Code with the built extension and runs suite.cjs in it. On Linux it needs a display: `xvfb-run -a npm run vscode:test`. */
import { execFileSync } from "node:child_process";
import { cp, mkdtemp, readFile, writeFile } from "node:fs/promises";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import path from "node:path";
import { runTests } from "@vscode/test-electron";

const extension = path.join(import.meta.dirname, "..");
// A repository of its own, with two versions of the file.
const folder = await mkdtemp(path.join(tmpdir(), "md2api-"));
const git = (...args) => execFileSync("git", ["-c", "user.name=Ada", "-c", "user.email=ada@example.com", ...args], { cwd: folder });
await cp(path.join(extension, "sample"), folder, { recursive: true });
await writeFile(path.join(folder, "other.yaml"), "name: not an API\n");
git("init", "-q");
git("add", ".");
git("commit", "-qm", "Parcels: first version");
const file = path.join(folder, "openapi.yaml");
await writeFile(file, (await readFile(file, "utf8")).replace("components:\n", `    post:\n      operationId: createParcel\n      summary: Create a parcel\n      responses: { "201": { description: It is on its way. } }\ncomponents:\n`));
git("commit", "-qam", "Create parcels");

// It allows no other website, as most servers do.
const server = createServer((q, r) => {
  let body = "";
  q.on("data", (d) => (body += d)).on("end", () => r.writeHead(200, { "Content-Type": "application/json", "X-Asked": q.method }).end(JSON.stringify({ path: q.url, key: q.headers["x-api-key"], cookie: q.headers.cookie, body })));
}).listen(0, "127.0.0.1");
await new Promise((ok) => server.once("listening", ok));
const { MD2_VSCODE_ARGS: more = "" } = process.env;
try {
  await runTests({
    extensionDevelopmentPath: extension,
    extensionTestsPath: path.join(extension, "test/suite.cjs"),
    extensionTestsEnv: { MD2_SERVER: `http://127.0.0.1:${server.address().port}` },
    cachePath: path.join(extension, ".vscode-test"),
    launchArgs: [folder, "--disable-extensions", "--disable-workspace-trust", ...more.split(" ").filter(Boolean)],
  });
} finally { server.close(); }
