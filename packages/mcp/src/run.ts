import { spawn, type ChildProcess, spawnSync } from "node:child_process";
import { randomBytes, timingSafeEqual } from "node:crypto";
import { existsSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import { tmpdir } from "node:os";
import path from "node:path";
import { isRunnable } from "../../../apps/web/src/lib/command.ts";
import type { Machine } from "../../../apps/web/src/lib/machine.ts";

/**
 * `md2magic run setup.md`: opens a runbook on this computer, where its commands have a button that runs them.
 * Only the page that this opened can ask for it: it has a key that no other page or program has, and only this
 * computer can reach it. Nothing runs before someone presses something.
 */
const WEB = path.join(import.meta.dirname, "run");
const TYPES: Record<string, string> = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".woff2": "font/woff2", ".svg": "image/svg+xml" };
const RULES = "default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; font-src 'self'; connect-src 'self'; img-src 'self' https: data:; base-uri 'none'; form-action 'none'; frame-ancestors 'none'";
const LONGEST = 200_000;
const isWindows = process.platform === "win32";

function machine(): Machine {
  if (process.platform === "win32") return "windows";
  if (process.platform !== "darwin") return "linux";
  // Node for Intel says x64 on every Mac.
  return process.arch === "arm64" || spawnSync("sysctl", ["-n", "sysctl.proc_translated"], { encoding: "utf8" }).stdout?.trim() === "1" ? "mac-arm" : "mac-intel";
}

/** As in the terminal it was started from: without what npx adds, which would change what npm and nvm do. */
function ownEnv(): NodeJS.ProcessEnv {
  const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^(npm_(?!config_registry$).*|INIT_CWD)$/i.test(k)));
  const key = Object.keys(env).find((k) => k.toLowerCase() === "path") ?? "PATH";
  env[key] = (env[key] ?? "").split(path.delimiter).filter((p) => !/[\\/](node_modules[\\/]\.bin|node-gyp-bin)$/.test(p)).join(path.delimiter);
  return env;
}

interface Ran { text: string; state: "running" | "ended"; code: number | null; output: string }

class Commands {
  readonly all = new Map<string, Ran>();
  private readonly children = new Map<string, ChildProcess>();
  private readonly dir = mkdtempSync(path.join(tmpdir(), "md2magic-run-"));
  private env = ownEnv();
  private cwd = process.cwd();
  private last = 0;
  constructor(private readonly tell: (change: Partial<Ran> & { text: string; more?: string }) => void) {
    writeFileSync(path.join(this.dir, "keep.cjs"), 'require("fs").writeFileSync(process.argv[2], JSON.stringify({ cwd: process.cwd(), env: process.env }), { mode: 0o600 })');
  }

  /** Each block runs in a shell of its own. The next one begins in the folder and with the variables that this one left. */
  private script(id: number, source: string, language: string): { command: string; args: string[] } {
    const file = (ending: string, body: string) => {
      const name = path.join(this.dir, `${id}.${ending}`);
      writeFileSync(name, body, { mode: 0o600 });
      return name;
    };
    const powershell = /^(powershell|pwsh|ps1?)$/i.test(language);
    if (isWindows && /^(cmd|bat|batch)$/i.test(language)) return { command: "cmd.exe", args: ["/d", "/c", source.split(/\r?\n/).filter((l) => l.trim() && !/^\s*(rem\b|::)/i.test(l)).join(" && ")] };
    if (isWindows || powershell) {
      const body = `[Console]::OutputEncoding = [Text.UTF8Encoding]::new()
$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'
${isWindows ? "$env:Path = (@($env:Path) + [Environment]::GetEnvironmentVariable('Path', 'Machine') + [Environment]::GetEnvironmentVariable('Path', 'User') | Where-Object { $_ }) -join ';'\n" : ""}$global:LASTEXITCODE = 0
$md2magic_code = 0
try {
${source}
$md2magic_code = $LASTEXITCODE
} catch { [Console]::Error.WriteLine($_); $md2magic_code = 1 } finally { & $env:MD2MAGIC_NODE $env:MD2MAGIC_KEEP $env:MD2MAGIC_LEFT }
exit $md2magic_code
`;
      return { command: isWindows ? "powershell.exe" : "pwsh", args: ["-NoLogo", "-NoProfile", "-ExecutionPolicy", "Bypass", "-File", file("ps1", `\ufeff${body}`)] };
    }
    const shell = /^zsh$/i.test(language) ? "zsh" : existsSync("/bin/bash") ? "/bin/bash" : "sh";
    // nvm is a function of the shell, so a new one has to load it.
    return { command: shell, args: [file("sh", `if [ -s "\${NVM_DIR:-$HOME/.nvm}/nvm.sh" ]; then . "\${NVM_DIR:-$HOME/.nvm}/nvm.sh" --no-use; fi
trap 'md2magic_code=$?; "$MD2MAGIC_NODE" "$MD2MAGIC_KEEP" "$MD2MAGIC_LEFT" || true; exit $md2magic_code' EXIT
set -e
${source}
`)] };
  }

  run(text: string, language: string) {
    if (this.all.get(text)?.state === "running") return;
    const id = ++this.last;
    const now: Ran = { text, state: "running", code: null, output: "" };
    this.all.set(text, now);
    this.tell(now);
    const say = (more: string) => {
      now.output = (now.output + more).slice(-LONGEST);
      this.tell({ text, more });
    };
    const left = path.join(this.dir, `${id}.json`);
    const end = (code: number | null) => {
      if (now.state === "ended") return;
      this.children.delete(text);
      Object.assign(now, { state: "ended", code });
      this.keep(left, id);
      for (const ending of ["sh", "ps1", "json"]) rmSync(path.join(this.dir, `${id}.${ending}`), { force: true });
      this.tell({ text, state: "ended", code });
    };
    const { command, args } = this.script(id, text, language);
    // Questions are asked and answered in the terminal, such as the one for a password.
    const child = spawn(command, args, { cwd: existsSync(this.cwd) ? this.cwd : process.cwd(), env: { ...this.env, MD2MAGIC_NODE: process.execPath, MD2MAGIC_KEEP: path.join(this.dir, "keep.cjs"), MD2MAGIC_LEFT: left }, stdio: [process.stdin.isTTY ? "inherit" : "ignore", "pipe", "pipe"] });
    this.children.set(text, child);
    process.stdout.write(`\n\x1b[1m> ${text.split("\n").join("\n> ")}\x1b[0m\n`);
    for (const [from, to] of [[child.stdout!, process.stdout], [child.stderr!, process.stderr]] as const) {
      from.setEncoding("utf8").on("data", (d: string) => {
        to.write(d);
        // Colours and lines that are written over belong to a terminal.
        say(d.replaceAll(new RegExp(`${id}\\.sh: line \\d+: `, "g"), "\0").replace(/[^\s\0]*\0/g, "").replace(/\x1b(?:\[[0-?]*[ -/]*[@-~]|\][^\x07]*\x07|[@-Z\\-_])/g, "").replace(/\r\n/g, "\n").replace(/[^\n]*\r(?!\n)/g, ""));
      });
    }
    child.on("error", (e) => { say(`${command} could not be started: ${e.message}\n`); end(127); });
    // Something it left running can hold its output open, so the end of the shell counts. What it still says comes first.
    child.on("exit", (code) => setTimeout(() => end(code), 150));
  }

  private keep(left: string, id: number) {
    // An older command that ends late does not take the folder back.
    if (id !== this.last || !existsSync(left)) return;
    try {
      const { cwd, env } = JSON.parse(readFileSync(left, "utf8"));
      this.cwd = cwd;
      this.env = Object.fromEntries(Object.entries(env as NodeJS.ProcessEnv).filter(([k]) => !/^(MD2MAGIC_(NODE|KEEP|LEFT)|SHLVL|_)$/.test(k)));
    } catch { /* It goes on where it was. */ }
  }

  stop(text: string) {
    const pid = this.children.get(text)?.pid;
    if (!pid) return;
    if (isWindows) return void spawnSync("taskkill", ["/pid", String(pid), "/t", "/f"]);
    // And what it has started, the last first.
    const list = spawnSync("ps", ["-A", "-o", "pid=,ppid="], { encoding: "utf8" }).stdout ?? "";
    const under = new Map<number, number[]>();
    for (const l of list.trim().split("\n")) {
      const [p, of] = l.trim().split(/\s+/).map(Number);
      under.set(of, [...(under.get(of) ?? []), p]);
    }
    const tree = [pid];
    for (let i = 0; i < tree.length; i++) tree.push(...(under.get(tree[i]) ?? []));
    for (const p of tree.reverse()) try { process.kill(p, "SIGTERM"); } catch { /* It has ended. */ }
  }

  end() {
    for (const text of this.children.keys()) this.stop(text);
    rmSync(this.dir, { recursive: true, force: true });
  }
}

const bodyOf = async (req: IncomingMessage) => {
  let text = "";
  for await (const d of req.setEncoding("utf8")) if ((text += d).length > 1_000_000) throw new Error("too long");
  return JSON.parse(text) as { text?: unknown; language?: unknown };
};

export async function runFile(given: string | undefined, { open = true, port = 4747 } = {}) {
  if (!given) throw new Error("Which file? For example:\n  npx @cybertechmind/md2magic run README.md");
  const file = path.resolve(given);
  if (!existsSync(file) || !statSync(file).isFile()) throw new Error(`There is no file ${file}`);

  const key = randomBytes(32).toString("hex");
  const listening = new Set<ServerResponse>();
  const commands = new Commands((change) => { for (const r of listening) r.write(`${JSON.stringify(change)}\n`); });
  let address = "";
  const allowed = (req: IncomingMessage) => {
    const got = Buffer.from(String(req.headers["x-md2magic-key"] ?? ""));
    return got.length === key.length && timingSafeEqual(got, Buffer.from(key)) && (req.headers.origin ?? address) === address;
  };
  const server = createServer(async (req, res) => {
    const send = (status: number, body: string | Buffer = "", type = "text/plain") => res.writeHead(status, { "content-type": type, "content-security-policy": RULES, "x-content-type-options": "nosniff", "referrer-policy": "no-referrer", "cache-control": "no-store" }).end(body);
    try {
      // Another website could have a name that leads to this computer.
      if (`http://${req.headers.host}` !== address) return send(403);
      const { pathname } = new URL(req.url ?? "/", address);
      if (req.method === "GET" && !pathname.startsWith("/api/")) {
        const at = path.join(WEB, pathname === "/" ? "index.html" : pathname);
        return at.startsWith(WEB + path.sep) && existsSync(at) && statSync(at).isFile() ? send(200, readFileSync(at), TYPES[path.extname(at)] ?? "application/octet-stream") : send(404);
      }
      if (!allowed(req)) return send(403);
      if (req.method === "GET" && pathname === "/api/file") return send(200, JSON.stringify({ text: readFileSync(file, "utf8"), name: path.basename(file), folder: path.dirname(file), machine: machine() }), "application/json");
      if (req.method === "GET" && pathname === "/api/commands") {
        res.writeHead(200, { "content-type": "application/x-ndjson", "cache-control": "no-store" });
        res.write(`${JSON.stringify({ all: [...commands.all.values()] })}\n`);
        listening.add(res);
        return void res.on("close", () => listening.delete(res));
      }
      if (req.method !== "POST") return send(404);
      const { text, language = "" } = await bodyOf(req);
      if (typeof text !== "string" || !text.trim() || typeof language !== "string") return send(400);
      if (pathname === "/api/stop") commands.stop(text);
      else if (pathname === "/api/run" && isRunnable(language)) commands.run(text, language);
      else return send(404);
      send(204);
    } catch {
      if (!res.headersSent) send(500);
    }
  });
  // The same address each time, as the browser keeps the progress for an address.
  await new Promise<void>((ok, no) => {
    server.once("error", (e: NodeJS.ErrnoException) => (e.code === "EADDRINUSE" ? server.listen(0, "127.0.0.1", ok) : no(e)));
    server.listen(port, "127.0.0.1", ok);
  });
  address = `http://127.0.0.1:${(server.address() as { port: number }).port}`;
  const url = `${address}/#${key}`;
  console.log(`${path.basename(file)} is open in your browser. If not, open this address:\n  ${url}\n\nCommands run in ${process.cwd()} when you press Run. Questions, such as for a password, are asked here.\nPress Ctrl C to end.`);
  if (open) {
    const [command, ...args] = process.platform === "darwin" ? ["open", url] : isWindows ? ["rundll32", "url.dll,FileProtocolHandler", url] : ["xdg-open", url];
    spawn(command, args, { stdio: "ignore", detached: true }).on("error", () => {}).unref();
  }
  const end = () => { commands.end(); process.exit(0); };
  process.on("SIGINT", end).on("SIGTERM", end);
}
