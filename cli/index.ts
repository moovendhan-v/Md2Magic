import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { parseArgs } from "node:util";
import SAMPLE from "../examples/workflow.md?raw";
import GUIDE from "../docs/guide.md?raw";
import { animations, changed, checked, film, outdated, Say, shown, sourceOfVideo, textIn } from "./files.ts";
import { mcp } from "./mcp.ts";
import { make, serve, show, srtFor } from "./open.ts";

const HELP = `md2video ${__VERSION__}: one Markdown file becomes an animated video with a voice

  md2video [film.md]           Open the film in your browser. What you or your AI write into the file is shown at once
  md2video new <film.md>       Begin with an example
  md2video check [film.md]     Name each mistake with its line
  md2video make [film.md]      Make the MP4 without a window. Needs Chrome or Edge
  md2video changes [film.md] [since]   What changed since a commit, an older file or a video (the last commit)
  md2video source <film.mp4>   The Markdown file that is inside of a video
  md2video find "<words>"      Find an animation by what you want to show. Without words, list all
  md2video guide               How to write a film, for you or for your AI
  md2video mcp                 The same for Claude Code and other AI tools

  -o, --out <file.mp4>   Where the video goes
      --srt              Also the subtitles as a file, for YouTube and others
      --no-subtitles     None in the picture
      --force            Make the video again, even if nothing changed
  -p, --port <number>    The port of the page (4870)
      --no-open          Only say the address
  -v, --version    -h, --help

The film stays on this computer. The voice, diagrams and slides are made by md2arch and md2slides inside your browser, so you have to be online.`;

const COMMANDS = ["new", "check", "make", "changes", "source", "find", "guide", "mcp"];
async function main() {
  const { values: o, positionals } = parseArgs({ allowPositionals: true, options: { out: { type: "string", short: "o" }, port: { type: "string", short: "p", default: "4870" }, force: { type: "boolean" }, srt: { type: "boolean" }, "no-subtitles": { type: "boolean" }, "no-open": { type: "boolean" }, version: { type: "boolean", short: "v" }, help: { type: "boolean", short: "h" } } });
  if (o.version) return console.log(__VERSION__);
  if (o.help) return console.log(HELP);
  const cmd = COMMANDS.includes(positionals[0]) ? positionals.shift()! : "open";
  if (cmd === "guide") return console.log(GUIDE);
  if (cmd === "mcp") return mcp();
  if (cmd === "find") {
    const words = positionals.join(" ");
    return console.log(words ? shown(animations(words).slice(0, 3)) : shown(animations(), false));
  }
  if (cmd === "new") {
    const name = positionals[0] ?? "film.md";
    if (existsSync(name)) throw new Say(`${name} is already there.`);
    writeFileSync(name, SAMPLE);
    return console.log(`${name} is there. Now: npx @cybertechmind/md2magic-video@latest ${name}`);
  }
  if (cmd === "source") {
    if (!positionals[0]) throw new Say("Which video? For example: md2video source film.mp4");
    const md = await textIn(positionals[0]);
    if (!o.out) return void process.stdout.write(md);
    if (existsSync(o.out)) throw new Say(`${o.out} is already there.`);
    writeFileSync(o.out, md);
    return console.log(o.out);
  }
  if (cmd === "changes") {
    // `changes main` in a folder with one film, or `changes film.md main`.
    const named = positionals[0] && existsSync(positionals[0]) ? positionals.shift() : undefined;
    return console.log(await changed(film(named), positionals[0]));
  }
  const file = film(positionals[0]);
  if (cmd === "check") {
    const { text, bad } = checked(file, readFileSync(file, "utf8"));
    const old = await outdated(file, readFileSync(file, "utf8"));
    console.log([text, old].filter(Boolean).join("\n"));
    if (bad) process.exitCode = 1;
    return;
  }
  if (cmd === "make") {
    const { text, bad } = checked(file, readFileSync(file, "utf8"));
    if (bad) throw new Say(text);
    const out = resolve(o.out ?? file.replace(/\.[^./\\]+$/, "") + ".mp4");
    if (!/\.mp4$/i.test(out)) throw new Say("The name of the video has to end in .mp4");
    if (!o.force && !o["no-subtitles"] && existsSync(out) && (!o.srt || existsSync(srtFor(out))) && (await sourceOfVideo(out)) === readFileSync(file, "utf8")) {
      process.stderr.write("Nothing changed since this video was made. To make it again: --force\n");
      return console.log(out);
    }
    const stop = new AbortController();
    process.once("SIGINT", () => stop.abort());
    let last = "";
    let loaded = 0;
    const say = (s: string) => { if (s !== last) process.stderr.write(process.stderr.isTTY ? `\r\x1b[K${s}` : `${s}\n`); last = s; };
    say("Drawing");
    await make(file, out, (n) => say(n.video !== undefined ? `Making the video: ${Math.floor(n.video * 10) * 10}%` : typeof n.loading === "number" ? `Loading the voice, only this once: ${(loaded = Math.max(loaded, Math.floor(n.loading / 10) * 10))}%` : `Making the voice: ${n.voice} of ${n.of} lines`), stop.signal, { srt: o.srt, plain: o["no-subtitles"] }).finally(() => process.stderr.isTTY && process.stderr.write("\r\x1b[K"));
    return console.log(o.srt ? `${out}\n${srtFor(out)}` : out);
  }
  const port = Number(o.port);
  if (!Number.isInteger(port) || port < 0 || port > 65535) throw new Say("--port is a number, such as 4870.");
  const { url } = await serve(file, { port });
  console.log(`${url}\n\nIt shows ${positionals[0] ?? file}, and follows every change. Stop with Ctrl+C.`);
  if (!o["no-open"]) show(url);
}
main().catch((e) => {
  console.error(e instanceof Say || e?.code?.startsWith?.("ERR_PARSE_ARGS") ? e.message : e);
  process.exit(1);
});
