// The website also hands out the command, so that npx can run it: npx https://md2db.cybertechmind.com/md2db.tgz
import { execFileSync } from "node:child_process";
import { renameSync } from "node:fs";

const [{ filename }] = JSON.parse(execFileSync("npm", ["pack", "./packages/md2db", "--pack-destination", "dist", "--json"], { encoding: "utf8" }));
renameSync(`dist/${filename}`, "dist/md2db.tgz");
