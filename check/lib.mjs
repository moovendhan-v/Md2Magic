import { createHash } from "node:crypto";
import path from "node:path";
import { canvasOf, changesOf } from "../apps/web/src/lib/canvas.ts";
import { name, part, SITE } from "../preview/lib.mjs";

/** The comment is found again by this. */
export const MARK = "<!-- md2magic-check -->";
/** A longer list says how many are missing. */
const MOST = 20;
const DOC = /\.(md|markdown|arch)$/i;
/** They change with nearly every pull request, and a text that names them says nothing about what is in them. */
const DULL = /(^|\/)(package\.json|[^/]*lock[^/]*|go\.(mod|sum)|requirements[^/]*\.txt|pyproject\.toml|Cargo\.toml|\.gitignore|LICENSE[^/]*)$/i;

const list = (s) => s.split(/[,\n]/).map((p) => p.trim().replace(/^-\s+/, "").replace(/^(["'`])(.*)\1$/, "$2").replace(/^\.?\//, "")).filter(Boolean);
const FRONT = /^\uFEFF?---[ \t]*\n([\s\S]*?)\n(?:---|\.\.\.)[ \t]*(?:\n|$)/;
/** Text without blocks of code, where an example may stand. */
const prose = (s) => s.replace(/^ {0,3}(`{3,}|~{3,})[^\n]*\n[\s\S]*?(?:^ {0,3}\1[`~]*[ \t]*$|(?![\s\S]))/gm, "");

/** What a topic says it describes: `<!-- covers: src/api, deploy/*.yml -->`. */
export const coversIn = (raw) => [...prose(raw).matchAll(/<!--\s*covers:([\s\S]*?)-->/gi)].flatMap((m) => list(m[1]));
/** The same for a whole file, in its front matter. */
export function coversOf(text) {
  const front = FRONT.exec(text)?.[1] ?? "";
  const [, line, below] = /^covers:[ \t]*(.*)((?:\n[ \t]*-[ \t].*)*)/im.exec(front) ?? [];
  return line === undefined ? [] : list(`${line.replace(/^\[(.*)\]\s*$/, "$1")}${below}`);
}
/** A folder stands for all that is in it. */
export function covered(file, patterns) {
  const is = (p) => { const at = p.replace(/\/+$/, ""); return at === "" || file === at || file.startsWith(`${at}/`) || path.posix.matchesGlob(file, at); };
  return patterns.some((p) => !p.startsWith("!") && is(p)) && !patterns.some((p) => p.startsWith("!") && is(p.slice(1)));
}

/** Paths that a text could name: `src/app.ts`, or a link to it. Which of them are files is seen later. */
export function namedIn(raw, doc) {
  const text = prose(raw).replace(/<!--[\s\S]*?-->/g, "");
  const found = new Set();
  for (const [, said] of text.matchAll(/`([^`\n]+)`/g)) {
    const at = said.trim().replace(/^\.?\//, "").replace(/:\d+(-\d+)?$/, "");
    if (/^[^\s]+$/.test(at)) found.add(at);
  }
  for (const [, to] of text.matchAll(/\]\(<?([^)\s>]+)/g)) {
    if (/^([a-z][a-z\d+.-]*:|\/\/|#)/i.test(to)) continue;
    let at = to.replace(/[?#].*$/, "");
    try { at = decodeURIComponent(at); } catch { /* Then as it is written. */ }
    found.add(path.posix.normalize(at.startsWith("/") ? at.slice(1) : path.posix.join(path.posix.dirname(doc), at)));
  }
  return found;
}

const canvas = (doc, text) => canvasOf({ text, app: "docs", path: doc });

/**
 * The topics that may no longer be true. `docs` are the pages as they are now, with `before` where this pull request
 * changed them; `files` is what it changed, and `tree` every path that there is now.
 */
export function stale({ docs, files, tree, mentions = true }) {
  const code = files.filter((f) => !DOC.test(f.filename) && f.status !== "unchanged");
  /** What was there, and is no longer: where it went, or null. */
  const gone = new Map(files.flatMap((f) => (f.status === "removed" ? [[f.filename, null]] : f.status === "renamed" ? [[f.previous_filename, f.filename]] : [])).filter(([was]) => !tree.has(was)));
  const found = [];
  for (const { file, text, before } of docs) {
    const now = canvas(file, text);
    const changes = before === undefined ? new Map() : changesOf(now, canvas(file, before)).changes;
    const why = (patterns, raw, touched) => {
      const reasons = new Map();
      const add = (f, how) => reasons.has(f.filename) || reasons.set(f.filename, { file: f.filename, sha: f.sha, how });
      if (patterns.length && !touched) for (const f of code) if (covered(f.filename, patterns) || (f.previous_filename && covered(f.previous_filename, patterns))) add(f, "covers");
      const named = namedIn(raw, file);
      // A name that leads nowhere is wrong, also where the topic was changed.
      const lost = [...gone].filter(([was]) => named.has(was)).map(([was, to]) => ({ was, to }));
      if (mentions && !touched) for (const f of code) if (f.status === "modified" && named.has(f.filename) && !DULL.test(f.filename)) add(f, "names");
      return { reasons: [...reasons.values()], lost };
    };
    const whole = why(coversOf(text), "", before !== undefined && before !== text);
    if (whole.reasons.length) found.push({ file, topic: null, title: now.title, ...whole });
    for (const t of now.topics) {
      const all = why(coversIn(t.raw), t.raw, changes.has(t.id));
      if (all.reasons.length || all.lost.length) found.push({ file, topic: t.id, title: t.title, ...all });
    }
  }
  // What is certainly wrong first.
  return found.sort((a, b) => (b.lost.length > 0) - (a.lost.length > 0)).map((f) => ({ ...f, key: keyOf(f) }));
}
/** A tick holds until one of these files changes again. */
const keyOf = ({ file, topic, reasons, lost }) => createHash("sha256").update(JSON.stringify([file, topic, reasons.map((r) => [r.file, r.sha]), lost])).digest("hex").slice(0, 12);

/** What people ticked in the comment. */
export const tickedIn = (body = "") => new Set([...body.matchAll(/^- \[x\] .*<!-- ([0-9a-f]{12}) -->$/gim)].map((m) => m[1]));

const plainly = (s) => s.replace(/[\u0000-\u001f\u007f]/g, " ").replace(/[\\`*_[\]<>|~#&@!]/g, (c) => `&#${c.charCodeAt(0)};`).slice(0, 120);
const some = (all, most, one) => `${all.slice(0, most).map(one).join(", ")}${all.length > most ? ` and ${all.length - most} more` : ""}`;

/** What the comment says. Null when every topic is up to date. */
export function comment({ found, ticked, repo, ref, open }) {
  if (!found.length) return null;
  const left = found.filter((f) => !ticked.has(f.key)).length;
  const shown = [...found].sort((a, b) => ticked.has(a.key) - ticked.has(b.key)).slice(0, MOST);
  const row = (f) => {
    const at = open ? `${SITE}/view?repo=${part(repo)}&file=${part(f.file)}&ref=${ref}` : `${SITE}/file?repo=${part(repo)}&file=${part(f.file)}&version=${ref}`;
    const by = (how) => f.reasons.filter((r) => r.how === how);
    const why = [
      ...f.lost.slice(0, 5).map(({ was, to }) => `names ${name(was)}, which ${to ? `is now ${name(to)}` : "is gone"}`),
      ...(by("covers").length ? [`describes ${some(by("covers"), 4, (r) => name(r.file))}`] : []),
      ...(by("names").length ? [`names ${some(by("names"), 4, (r) => name(r.file))}`] : []),
    ];
    return `- [${ticked.has(f.key) ? "x" : " "}] [**${plainly(f.title)}**](${at}${f.topic ? `#${part(f.topic)}` : ""}) in ${name(f.file)} ${why.join("; ")} <!-- ${f.key} -->`;
  };
  const say = left
    ? `**${left === 1 ? "One topic describes" : `${left} topics describe`} code that this pull request changes. ${left === 1 ? "Is it" : "Are they"} still true?**`
    : "**All topics about the changed code were looked at.**";
  const ask = shown.filter((f) => !ticked.has(f.key));
  return [
    MARK,
    say,
    "",
    ...shown.map(row),
    ...(found.length > MOST ? ["", `And ${found.length - MOST} more.`] : []),
    "",
    ...(left ? ["Update a topic, and it leaves this list. If it is still true, tick it: the tick stays until that code changes again.", ""] : []),
    ...(ask.length ? ["<details><summary>Let your AI look at it</summary>", "", "````text", "This branch changes code that our documentation describes. For each topic below, read the topic and the files, and look at what this branch changed in them.", "If the topic is no longer true, correct only what is wrong: text, diagram steps, notes and slides. If it is still true, leave it and say why.", "", ...ask.map((f) => `- ${bare(f.file)}, topic "${bare(f.title)}": ${[...f.reasons.map((r) => r.file), ...f.lost.map((l) => (l.to ? `${l.was} (now ${l.to})` : `${l.was} (gone)`))].slice(0, 12).map(bare).join(", ")}`), "````", "", "</details>", ""] : []),
    `<sub>At ${ref.slice(0, 7)}. Checked by [Md2Magic](${SITE}/docs/docs-check)</sub>`,
  ].join("\n");
}
const bare = (s) => s.replace(/[\u0000-\u001f\u007f`]/g, "?").slice(0, 200);
