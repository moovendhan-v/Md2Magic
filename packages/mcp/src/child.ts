import { type ChildProcess, spawn } from "node:child_process";

export interface Message { jsonrpc?: string; id?: number | string | null; method?: string; params?: unknown; result?: unknown; error?: { code: number; message: string } }
/** The first time, npx has to fetch the package. */
const PATIENCE = 120_000;
/** Making a video takes minutes. A server that ends is noticed at once. */
const LONG = 1_800_000;

/** Reads one message from each line. */
export function lines(hear: (m: Message) => void, wrong: () => void = () => {}) {
  let rest = "";
  return (text: string) => {
    rest += text;
    for (let end; (end = rest.indexOf("\n")) >= 0; rest = rest.slice(end + 1)) {
      const line = rest.slice(0, end).trim();
      if (!line) continue;
      let m: unknown;
      try { m = JSON.parse(line); } catch { wrong(); continue; }
      if (m && typeof m === "object" && !Array.isArray(m)) hear(m as Message); else wrong();
    }
  };
}

/** The MCP server of a product. It starts when it is needed for the first time, and again if it ended. */
export class Child {
  private process?: ChildProcess;
  private started?: Promise<unknown>;
  private last = 0;
  private readonly open = new Map<Message["id"], { ok(v: unknown): void; no(e: Error): void }>();

  constructor(private readonly run: string[], private readonly abilities: object, /** Passes on what the server asks the AI tool, such as which folder is open. */ private readonly up?: (method: string, params: unknown) => Promise<unknown>) {}

  async ask(method: string, params: unknown): Promise<unknown> {
    await (this.started ??= this.start());
    return this.request(method, params);
  }
  stop() { this.process?.kill(); }

  private start() {
    const windows = process.platform === "win32";
    const child = spawn(windows ? "npx.cmd" : "npx", ["-y", ...this.run], { stdio: ["pipe", "pipe", "inherit"], shell: windows });
    this.process = child;
    const end = (why: string) => {
      if (this.process !== child) return;
      this.process = this.started = undefined;
      for (const o of this.open.values()) o.no(new Error(why));
      this.open.clear();
    };
    child.on("error", (e) => end(`${this.run[0]} could not be started: ${e.message}`));
    child.on("exit", () => end(`${this.run[0]} ended. Is there a connection to npm?`));
    child.stdin!.on("error", () => {});
    child.stdout!.setEncoding("utf8").on("data", lines((m) => this.hear(m)));
    return this.request("initialize", { protocolVersion: "2025-06-18", capabilities: this.abilities, clientInfo: { name: "md2magic", version: "1" } }).then(() => this.send({ method: "notifications/initialized" })).catch((e) => { child.kill(); end(String(e)); throw e; });
  }
  private send(m: Message) { this.process?.stdin?.write(`${JSON.stringify({ jsonrpc: "2.0", ...m })}\n`); }
  private request(method: string, params: unknown) {
    return new Promise<unknown>((ok, no) => {
      const id = ++this.last;
      const timer = setTimeout(() => { this.open.delete(id); no(new Error(`${this.run[0]} did not answer`)); }, method === "tools/call" ? LONG : PATIENCE);
      this.open.set(id, { ok: (v) => { clearTimeout(timer); ok(v); }, no: (e) => { clearTimeout(timer); no(e); } });
      this.send({ id, method, params });
    });
  }
  private hear(m: Message) {
    if (m.method) {
      if (m.id === undefined) return;
      const answer = (more: Message) => this.send({ id: m.id, ...more });
      if (m.method === "ping") return answer({ result: {} });
      if (m.method !== "roots/list" || !this.up) return answer({ error: { code: -32601, message: "There is no such method" } });
      return void this.up(m.method, m.params).then((result) => answer({ result }), (e: Error) => answer({ error: { code: -32603, message: e.message } }));
    }
    const wait = this.open.get(m.id);
    this.open.delete(m.id);
    if (m.error) wait?.no(new Error(m.error.message)); else wait?.ok(m.result);
  }
}
