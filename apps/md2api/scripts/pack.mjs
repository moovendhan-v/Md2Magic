// The website also hands out the command, so that npx can run it: npx https://md2api.cybertechmind.com/md2api.tgz
import { execFileSync } from "node:child_process";
import { renameSync } from "node:fs";

const [{ filename }] = JSON.parse(execFileSync("npm", ["pack", "./packages/md2api", "--pack-destination", "dist", "--json"], { encoding: "utf8" }));
renameSync(`dist/${filename}`, "dist/md2api.tgz");
