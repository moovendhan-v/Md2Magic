import path from "node:path";

export const SITE = "https://md2magic.cybertechmind.com";
/** The comment is found again by this. */
export const MARK = "<!-- md2magic-preview -->";
/** A longer list says how many are missing. */
const MOST = 30;

/** Whether a file is one of the patterns, and not one that a "!" leaves out. */
export function wanted(file, patterns) {
  const lines = patterns.split("\n").map((l) => l.trim()).filter(Boolean);
  const is = (p) => path.posix.matchesGlob(file, p);
  return /\.(md|markdown|arch)$/i.test(file) && lines.some((p) => !p.startsWith("!") && is(p)) && !lines.some((p) => p.startsWith("!") && is(p.slice(1)));
}

export const part = (s) => encodeURIComponent(s).replaceAll("%2F", "/").replace(/[()]/g, (c) => `%${c.charCodeAt(0).toString(16)}`);
/** The name of a file is written by whoever made the pull request, so it must stay text. */
export const name = (s) => `\`${s.replace(/[`|\\[\]\u0000-\u001f\u007f]/g, "?")}\``;

/** The page of a file. A private repository can only be opened after a login. */
export function link({ repo, file, ref, base, open, tour }) {
  if (!open) return `${SITE}/file?repo=${part(repo)}&file=${part(file)}&version=${ref}`;
  return `${SITE}/view?repo=${part(repo)}&file=${part(file)}&ref=${ref}${base ? `&base=${base}` : ""}${tour ? "&tour" : ""}`;
}

/** What the comment says. Null when no file is wanted. */
export function comment({ files, patterns, repo, ref, base, open }) {
  const pages = files.filter((f) => f.status !== "removed" && f.status !== "unchanged" && wanted(f.filename, patterns));
  if (!pages.length) return null;
  const rows = pages.slice(0, MOST).map((f) => {
    const to = { repo, file: f.filename, ref, open };
    const isNew = f.status === "added" || f.status === "copied";
    const what = isNew ? "New" : f.status === "renamed" ? "Moved" : "Changed";
    // A file that was elsewhere before has nothing to be compared with.
    const page = link({ ...to, base: what === "Changed" ? base : undefined });
    return `| [${name(f.filename)}](${page}) | ${what} |${open ? ` [Take the tour](${link({ ...to, tour: true })}) |` : ""}`;
  });
  return [
    MARK,
    `**${pages.length === 1 ? "This page" : `These ${pages.length} pages`} in the pull request, as readers will see ${pages.length === 1 ? "it" : "them"}**`,
    "",
    `| Page | |${open ? " |" : ""}`,
    `| --- | --- |${open ? " --- |" : ""}`,
    ...rows,
    ...(pages.length > MOST ? ["", `And ${pages.length - MOST} more.`] : []),
    "",
    `<sub>At ${ref.slice(0, 7)}. ${open ? "Changed topics are marked on the page." : "The repository is private, so sign in to open them."} Made with [Md2Magic](${SITE})</sub>`,
  ].join("\n");
}
