// Runs everything at once: the gateway on the public port, and behind it the products on local ports.
//   node scripts/run.mjs start   the built apps
//   node scripts/run.mjs dev     development servers with hot reload
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const at = (...p) => path.join(root, ...p);
const dev = process.argv[2] === "dev";
if (existsSync(at(".env"))) process.loadEnvFile(at(".env"));

const PORT = { docs: 3101, slides: 3102, arch: 3103, web: 3104, docsPages: 3105 };
const next = (name, port, ...flags) => ({
  cwd: at("products", name),
  args: [at("products", name, "node_modules/next/dist/bin/next"), dev ? "dev" : "start", ...flags, "-H", "127.0.0.1", "-p", String(port)],
});

const services = {
  docs: { cwd: root, args: [at("scripts/docs-server.mjs")], env: { PORT: PORT.docs } },
  arch: next("arch", PORT.arch),
  slides: dev
    ? next("slides", PORT.slides, "--webpack")
    : { cwd: at("products/slides/.next/standalone/products/slides"), args: ["server.js"], env: { PORT: PORT.slides, HOSTNAME: "127.0.0.1" } },
  gateway: { cwd: at("apps/server"), args: dev ? [at("node_modules/@nestjs/cli/bin/nest.js"), "start", "--watch"] : ["dist/main.js"] },
};
if (dev) {
  services.web = { cwd: at("apps/web"), args: [at("node_modules/vite/bin/vite.js"), "--host", "127.0.0.1", "--port", String(PORT.web), "--strictPort"] };
  services["docs-pages"] = next("docs", PORT.docsPages);
  Object.assign(services.gateway, { env: { WEB_UPSTREAM: `http://127.0.0.1:${PORT.web}`, DOCS_UPSTREAM: `http://127.0.0.1:${PORT.docsPages}`, DOCS_API_UPSTREAM: `http://127.0.0.1:${PORT.docs}` } });
}

const needed = dev
  ? { "products/docs/node_modules": "npm run setup", "products/slides/node_modules": "npm run setup", "products/arch/node_modules": "npm run setup" }
  : {
      "products/docs/out/index.html": "npm run build",
      "products/slides/.next/standalone/products/slides/server.js": "npm run build",
      "products/arch/.next/BUILD_ID": "npm run build",
      "apps/web/dist/index.html": "npm run build",
      "apps/server/dist/main.js": "npm run build",
    };
for (const [file, command] of Object.entries(needed)) {
  if (existsSync(at(file))) continue;
  console.error(`${file} is missing. Run "${command}" first.`);
  process.exit(1);
}

const children = new Map();
let stopping = false;
function stop(code) {
  if (stopping) return;
  stopping = true;
  process.exitCode = code;
  for (const child of children.values()) child.kill("SIGTERM");
  setTimeout(() => children.forEach((c) => c.kill("SIGKILL")), 5000).unref();
}

const width = Math.max(...Object.keys(services).map((n) => n.length));
for (const [name, { cwd, args, env }] of Object.entries(services)) {
  const child = spawn(process.execPath, args, {
    cwd,
    env: { ...process.env, NODE_ENV: dev ? "development" : "production", NEXT_TELEMETRY_DISABLED: "1", ...env },
    stdio: ["ignore", "pipe", "pipe"],
  });
  children.set(name, child);
  for (const stream of [child.stdout, child.stderr]) {
    let rest = "";
    stream.setEncoding("utf8").on("data", (text) => {
      const lines = (rest + text).split("\n");
      rest = lines.pop();
      for (const line of lines) if (line.trim()) console.log(`${name.padEnd(width)} │ ${line}`);
    });
  }
  child.on("exit", (code) => {
    children.delete(name);
    if (stopping) return;
    // All or nothing, so that Docker or a service manager can restart the whole.
    console.error(`${name} stopped (${code}). Stopping the others.`);
    stop(code || 1);
  });
}
process.on("SIGINT", () => stop(0));
process.on("SIGTERM", () => stop(0));
