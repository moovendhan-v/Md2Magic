import { writeFile } from "node:fs/promises";
import path from "node:path";
import { build } from "esbuild";

/*
 * Asks every server for its tools, and writes them to src/tools.json. So nothing has to be started to find a tool.
 * Run it after a new version of a server is in src/servers.json.
 */
const here = import.meta.dirname;
const { outputFiles } = await build({ entryPoints: [path.join(here, "src/child.ts")], bundle: true, platform: "node", format: "esm", write: false });
const { Child } = await import(`data:text/javascript;base64,${Buffer.from(outputFiles[0].contents).toString("base64")}`);
const servers = (await import("./src/servers.json", { with: { type: "json" } })).default;
const tools = [];
for (const [id, { run }] of Object.entries(servers)) {
  const child = new Child(run, {});
  const got = await child.ask("tools/list", {});
  for (const t of got.tools) tools.push({ name: `${id}.${t.name}`, description: t.description, inputs: t.inputSchema, ...(t.annotations?.readOnlyHint && { reads: true }) });
  child.stop();
}
await writeFile(path.join(here, "src/tools.json"), `${JSON.stringify(tools, null, 1)}\n`);
console.log(tools.map((t) => t.name).join("\n"));
