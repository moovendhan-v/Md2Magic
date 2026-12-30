import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { parseArgs } from "node:util";
import SAMPLE from "../examples/1-carousel.md?raw";
import GUIDE from "../docs/guide.md?raw";
import { fromPost } from "../src/lib/post.ts";
import { checked, doc, layouts, Say, shown, textIn } from "./files.ts";
import { mcp } from "./mcp.ts";
import { folderFor, make, serve, show } from "./open.ts";

const HELP = `md2image ${__VERSION__}: one Markdown file becomes images for posts, stories and thumbnails

  md2image [post.md]          Open the file in your browser. What you or your AI write into it is shown at once
  md2image new <post.md>      Begin with an example
  md2image from <article.md>  Make an infographic of an article, or a carousel with --as carousel
  md2image check [post.md]    Name each mistake with its line
  md2image make [post.md]     Make all images without a window. Needs Chrome or Edge
  md2image source <post.png>  The Markdown file that is inside of an image
  md2image find "<words>"     Find a layout by what you want to show. Without words, list all
  md2image guide              How to write a file, for you or for your AI
  md2image mcp                The same for Claude Code and other AI tools

      --as <kind>        infographic or carousel, for md2image from
  -o, --out <folder>     Where the images go (post-images, beside the file)
  -p, --port <number>    The port of the page (4880)
      --no-open          Only say the address
  -v, --version    -h, --help

The file stays on this computer. Diagrams and slides are drawn by md2arch and md2slides inside your browser, so for them you have to be online.`;

const COMMANDS = ["new", "from", "check", "make", "source", "find", "guide", "mcp"];
async function main() {
  const { values: o, positionals } = parseArgs({ allowPositionals: true, options: { as: { type: "string", default: "infographic" }, out: { type: "string", short: "o" }, port: { type: "string", short: "p", default: "4880" }, "no-open": { type: "boolean" }, version: { type: "boolean", short: "v" }, help: { type: "boolean", short: "h" } } });
  if (o.version) return console.log(__VERSION__);
  if (o.help) return console.log(HELP);
  const cmd = COMMANDS.includes(positionals[0]) ? positionals.shift()! : "open";
  if (cmd === "guide") return console.log(GUIDE);
  if (cmd === "mcp") return mcp();
  if (cmd === "find") {
    const words = positionals.join(" ");
    return console.log(words ? shown(layouts(words).slice(0, 3)) : shown(layouts(), false));
  }
  if (cmd === "new") {
    const name = positionals[0] ?? "post.md";
    if (existsSync(name)) throw new Say(`${name} is already there.`);
    writeFileSync(name, SAMPLE);
    return console.log(`${name} is there. Now: npx @cybertechmind/md2magic-image@latest ${name}`);
  }
  if (cmd === "from") {
    if (!positionals[0]) throw new Say("Which article? For example: md2image from article.md");
    if (o.as !== "infographic" && o.as !== "carousel") throw new Say("--as is infographic or carousel.");
    const article = doc(positionals[0]);
    const name = positionals[1] ?? `${article.replace(/\.[^./\\]+$/, "")}-${o.as}.md`;
    if (existsSync(name)) throw new Say(`${name} is already there.`);
    const { md, cut } = fromPost(readFileSync(article, "utf8"), o.as);
    if (!md) throw new Say("There is no text in this article.");
    writeFileSync(name, md);
    return console.log(`${name} is there.${cut ? ` ${cut} more parts had no room.` : ""} It has the main sentences of the article. An AI can write it shorter, with the guide.
Now: npx @cybertechmind/md2magic-image@latest ${name}`);
  }
  if (cmd === "source") {
    if (!positionals[0]) throw new Say("Which image? For example: md2image source post.png");
    return void process.stdout.write(textIn(positionals[0]));
  }
  const file = doc(positionals[0]);
  const { text, bad } = checked(file, readFileSync(file, "utf8"));
  if (cmd === "check") {
    console.log(text);
    if (bad) process.exitCode = 1;
    return;
  }
  if (cmd === "make") {
    if (bad) throw new Say(text);
    const stop = new AbortController();
    process.once("SIGINT", () => stop.abort());
    for (const path of await make(file, o.out ?? folderFor(file), stop.signal)) console.log(path);
    return;
  }
  const port = Number(o.port);
  if (!Number.isInteger(port) || port < 0 || port > 65535) throw new Say("--port is a number, such as 4880.");
  const { url } = await serve(file, { port });
  console.log(`${url}\n\nIt shows ${positionals[0] ?? file}, and follows every change. Stop with Ctrl+C.`);
  if (!o["no-open"]) show(url);
}
main().catch((e) => {
  console.error(e instanceof Say || e?.code?.startsWith?.("ERR_PARSE_ARGS") ? e.message : e);
  process.exit(1);
});
