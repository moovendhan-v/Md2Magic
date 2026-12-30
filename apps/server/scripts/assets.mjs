// Puts together what the Worker serves, in assets/: the website, and the md2magic command, so that npx can run it from there.
import { execFileSync } from "node:child_process";
import { cpSync, renameSync, rmSync } from "node:fs";
import path from "node:path";

const here = path.resolve(import.meta.dirname, "..");
const assets = path.join(here, "assets");
rmSync(assets, { recursive: true, force: true });
cpSync(path.join(here, "../web/dist"), assets, { recursive: true });
// It is built already.
const [{ filename }] = JSON.parse(execFileSync("npm", ["pack", "--ignore-scripts", "--pack-destination", assets, "--json"], { cwd: path.join(here, "../../packages/mcp"), encoding: "utf8" }));
renameSync(path.join(assets, filename), path.join(assets, "md2magic-mcp.tgz"));
