/*
 * Makes the voices of Markdown files, so that Md2Magic can read them to everyone at once. It runs on GitHub's computers:
 * see https://md2magic.cybertechmind.com/docs/shared-voice
 *
 *   node voice.mjs <folder for the voices>
 *
 * FILES: which files, as Git patterns, one on each line. VOICE: whose voice, such as af_heart.
 * The voices are made in a browser, by the same page that reads a file aloud. The text of the files stays in that browser.
 */
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync, appendFileSync } from "node:fs";
import path from "node:path";
import { chromium } from "playwright-core";

const SITE = process.env.MD2MAGIC_SITE || "https://md2magic.cybertechmind.com";
const BRANCH = "md2magic-voice";
const out = process.argv[2];
if (!out) throw new Error("Say which folder the voices go to");
const git = (...args) => execFileSync("git", args, { maxBuffer: 64_000_000, stdio: ["ignore", "pipe", "ignore"] });
const names = (command, ...args) => git(command, "-z", ...args).toString().split("\0").filter(Boolean);

const patterns = (process.env.FILES || "docs/**/*.md").split("\n").map((l) => l.trim()).filter(Boolean);
const here = new Set(names("ls-files"));
const wanted = names("ls-files", "--", ...patterns.map((p) => `:(glob)${p}`)).filter((f) => /\.(md|markdown|arch)$/i.test(f) && existsSync(f));

/** What is on the branch already. */
const old = new Map();
try {
  git("fetch", "--depth=1", "origin", `+refs/heads/${BRANCH}:refs/md2magic/voice`);
  for (const f of names("ls-tree", "-r", "--name-only", "refs/md2magic/voice")) old.set(f, git("show", `refs/md2magic/voice:${f}`));
} catch {
  console.log("No voices were saved before.");
}
const about = (bytes) => {
  try {
    return JSON.parse(bytes.subarray(4, 4 + bytes.readUInt32LE(0)).toString("utf8"));
  } catch {
    return {};
  }
};
/** Another language that a file says it is in. The voices only speak English. */
const other = (text) => {
  const front = /^\uFEFF?---[ \t]*\n([\s\S]*?)\n(?:---|\.\.\.)[ \t]*(?:\n|$)/.exec(text.replace(/\r\n?/g, "\n"))?.[1] ?? "";
  const code = /^language[ \t]*:[ \t]*["']?([a-z]{2,3})(?![a-z])/im.exec(front)?.[1].toLowerCase();
  return code && code !== "en" ? code : undefined;
};
const save = (file, bytes) => {
  const to = path.join(out, file);
  mkdirSync(path.dirname(to), { recursive: true });
  writeFileSync(to, bytes);
};

// GitHub ends a job after a while, and then nothing would be saved. What is left is made the next time.
const END = Date.now() + 1000 * 60 * (Number(process.env.MINUTES) || 90);
let changed = 0, failed = 0;
// Those of files that are gone go too, and the others stay.
for (const [name, bytes] of old) {
  if (here.has(name.replace(/\.voice$/, ""))) save(name, bytes);
  else changed++;
}

const todo = wanted.flatMap((file) => {
  const text = readFileSync(file, "utf8");
  if (other(text)) {
    console.log(`${file}: skipped. It is in another language (${other(text)}), and voices are only made in English for now.`);
    return [];
  }
  const had = old.get(`${file}.voice`);
  const { hash, voice: was } = had ? about(had) : {};
  const now = createHash("sha256").update(text.replace(/\r\n?/g, "\n")).digest("hex");
  // Someone saved it beside the file.
  if (existsSync(`${file}.voice`) && about(readFileSync(`${file}.voice`)).hash === now) return [];
  const voice = process.env.VOICE || was || "af_heart";
  const same = hash === now && was === voice;
  return same || !text.trim() ? [] : [{ file, text, voice, ...(had && was === voice ? { old: had.toString("base64") } : {}) }];
});
console.log(`${wanted.length} files, ${todo.length} of them are new or have changed.`);

if (todo.length) {
  const browser = await chromium.launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : { channel: "chrome" }) });
  // One browser for all, so that the voice is downloaded once.
  const context = await browser.newContext();
  for (const job of todo) {
    if (Date.now() > END) {
      console.log("::warning::There was no time for all files. Run it again for the others.");
      break;
    }
    const page = await context.newPage();
    const began = Date.now();
    const timer = setInterval(() => void page.evaluate(() => window.md2magicProgress).then((p) => p && console.log(`  ${job.file}: ${p} lines`), () => {}), 30_000);
    try {
      await page.goto(`${SITE}/view?make`);
      await page.waitForFunction(() => window.md2magicVoice, null, { timeout: 60_000 });
      const { voice, lines, fresh } = await Promise.race([page.evaluate((j) => window.md2magicVoice(j), job), new Promise((_, late) => setTimeout(() => late(new Error("it took too long")), END + 600_000 - Date.now()).unref())]);
      save(`${job.file}.voice`, Buffer.from(voice, "base64"));
      changed++;
      console.log(`${job.file}: ${lines} lines, ${fresh} of them made now, in ${Math.round((Date.now() - began) / 1000)} seconds.`);
    } catch (err) {
      failed++;
      console.log(`::warning file=${job.file}::The voice was not made: ${err instanceof Error ? err.message.split("\n")[0] : err}`);
    }
    clearInterval(timer);
    await page.close();
  }
  await browser.close();
}
if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `changed=${changed > 0}\n`);
// What was made is saved either way.
if (failed && !changed) process.exitCode = 1;
