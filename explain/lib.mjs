import { createHash } from "node:crypto";
import path from "node:path";
import { link, name, SITE } from "../preview/lib.mjs";

/** The comment is found again by this. */
export const MARK = "<!-- md2magic-explain -->";
/** More steps are folded away, and more files are counted. */
const STEPS = 6;
const NAMES = 4;
/** Fewer new lines than this need no test of their own. */
const SMALL = 10;

export const pageName = (number) => `pr-${number}.md`;
/** The commit that a page says it was written for: `commit: <id>` in its front matter. */
export const writtenFor = (text) => /^commit:[ \t]*["']?([\da-f]{7,64})\b/im.exec(/^\uFEFF?---[ \t]*\r?\n([\s\S]*?)\r?\n---/.exec(text)?.[1] ?? "")?.[1].toLowerCase();

/*
 * All of this goes by the names of files. That is quick and the same each time, and it is sometimes wrong, which the
 * comment says.
 */
const TEST = /(^|\/)(tests?|__tests__|specs?|e2e|cypress|fixtures|testdata)\/|[._-](test|spec)s?\.\w+$|(^|\/)(test_[^/]*|conftest)\.py$|(Test|Tests|Spec)\.(java|kt|cs|php|swift|scala)$/i;
/** The kinds of files, and at which place they are read. The first that fits counts. */
const KINDS = [
  { id: "test", at: 5, say: "Tests", is: TEST },
  { id: "types", at: 1, say: "Types and data", is: /(^|\/)(types?|models?|schemas?|entities|dtos?|migrations?)\/|(^|\/)(types?|models?|schemas?)\.\w+$|\.d\.[cm]?ts$|\.(sql|prisma|proto|graphql|gql|avsc)$/i },
  { id: "docs", at: 6, say: "Documents", folders: 1, is: /\.(md|mdx|markdown|rst|adoc|txt|arch)$/i },
  { id: "setup", at: 4, say: "Setup", folders: 1, is: /(^|\/)(Dockerfile|Makefile|Jenkinsfile|Procfile)[^/]*$|(^|\/)\.[^/]+$|(^|\/)\.(github|circleci|husky)\/|\.(ya?ml|toml|ini|cfg|conf|properties|jsonc?|xml|tf|tfvars|gradle|lock)$|\.config\.\w+$/i },
  { id: "interface", at: 3, say: "Interface", is: /\.(tsx|jsx|vue|svelte|astro|css|scss|sass|less|html?|hbs|ejs|erb|xaml|storyboard)$/i },
  { id: "logic", at: 2, say: "Logic", is: /(?:)/ },
];
const LOCK = /(^|\/)([^/]*[-.]lock(\.\w+)?|package-lock\.json|npm-shrinkwrap\.json|go\.sum|Package\.resolved)$/i;
const GENERATED = /(^|\/)(dist|vendor|node_modules|third_party|generated|__generated__|__snapshots__)\/|\.(min\.(js|css)|map|snap|pb\.\w+|g\.dart|designer\.cs)$|_pb2(_grpc)?\.pyi?$|\.(generated|gen)\.\w+$/i;
const PICTURE = /\.(png|jpe?g|gif|webp|avif|svg|ico|bmp|mp[34]|webm|mov|wav|ogg|woff2?|ttf|otf|eot|pdf)$/i;
const DEPENDENCIES = /(^|\/)(package\.json|go\.mod|requirements[^/]*\.(txt|in)|pyproject\.toml|Pipfile|Cargo\.toml|Gemfile|[^/]+\.gemspec|pom\.xml|build\.gradle(\.kts)?|libs\.versions\.toml|composer\.json|[^/]+\.csproj|Package\.swift|pubspec\.yaml|mix\.exs|\.gitmodules)$/i;
const WORKFLOW = /^\.github\/(workflows|actions)\/|^\.circleci\/|(^|\/)(\.gitlab-ci\.yml|Jenkinsfile|azure-pipelines\.yml|action\.ya?ml)$/i;
const MIGRATION = /(^|\/)(migrations?|migrate)\//i;

const size = (f) => f.additions + f.deletions;
const sum = (files, what) => files.reduce((n, f) => n + f[what], 0);
/** Another repository inside this one, of which only the commit is written down. */
const isRepo = (f) => /^[-+]Subproject commit /m.test(f.patch ?? "");
const kindOf = (f) => KINDS.find((k) => (isRepo(f) ? k.id === "setup" : k.is.test(f.filename)));

/** What only people can judge. A file is never skimmed when it is one of these, wherever it is. */
const CARE = [
  { say: "Changes the database", is: (f) => MIGRATION.test(f.filename) },
  { say: "Runs in the build, often with access to keys", is: (f) => WORKFLOW.test(f.filename) },
  { say: "Lists what is installed from others", is: (f) => DEPENDENCIES.test(f.filename) || isRepo(f) },
];
/** Why nobody has to read a file line by line, or undefined. */
function skimmed(f, patterns) {
  if (f.status === "removed") return "Deleted: only ask whether something still needs them";
  if (f.status === "renamed" && !size(f)) return "Moved, with nothing changed inside";
  if (LOCK.test(f.filename)) return "Lock files";
  if (PICTURE.test(f.filename)) return "Pictures, sound and fonts";
  if (GENERATED.test(f.filename) || fits(f.filename, patterns)) return "Made by a tool, or copied from elsewhere";
  if (!size(f)) return "No lines to compare: empty, not text, or only its rights changed";
}
const fits = (file, patterns) => {
  const is = (p) => path.posix.matchesGlob(file, p);
  return patterns.some((p) => !p.startsWith("!") && is(p)) && !patterns.some((p) => p.startsWith("!") && is(p.slice(1)));
};

/** Files by folder. Folders inside others join them, the deepest first, until there are few enough. `folder` is null for files from everywhere. */
export function parts(files, most = 4) {
  const inOrder = (some) => some.toSorted((a, b) => size(b) - size(a));
  if (most === 1 && new Set(files.map((f) => path.posix.dirname(f.filename))).size > 1) return [{ folder: null, files: inOrder(files) }];
  const found = new Map();
  for (const f of files) {
    const at = path.posix.dirname(f.filename);
    found.set(at, [...(found.get(at) ?? []), f]);
  }
  const depth = (p) => (p === "." ? 0 : p.split("/").length);
  while (found.size > most) {
    const deepest = [...found.keys()].sort((a, b) => depth(b) - depth(a) || sum(found.get(a), "changes") - sum(found.get(b), "changes"))[0];
    // Folders at the top of the repository have nothing in common.
    if (depth(deepest) < 2) break;
    const up = path.posix.dirname(deepest);
    found.set(up, [...(found.get(up) ?? []), ...found.get(deepest)]);
    found.delete(deepest);
  }
  return [...found].map(([folder, inside]) => ({ folder, files: inOrder(inside) }));
}

/** What to read and in which order, what to skim, and what to look at closely. */
export function explain(files, skim = "") {
  const patterns = skim.split("\n").map((l) => l.trim()).filter(Boolean);
  const care = CARE.map(({ say, is }) => ({ say, files: files.filter(is) })).filter((c) => c.files.length);
  const careful = new Set(care.flatMap((c) => c.files));
  const why = new Map(files.map((f) => [f, careful.has(f) ? undefined : skimmed(f, patterns)]));
  const read = files.filter((f) => !why.get(f));
  const steps = KINDS.toSorted((a, b) => a.at - b.at).flatMap((kind) =>
    parts(read.filter((f) => kindOf(f) === kind), kind.folders).sort((a, b) => sum(b.files, "changes") - sum(a.files, "changes")).map((p) => ({ kind: kind.say, ...p })));
  const reasons = [...new Set(why.values())].filter(Boolean).map((say) => ({ say, files: files.filter((f) => why.get(f) === say) }));

  // A changed test counts for a file when it has its name in its own, or in its lines.
  const tests = files.filter((f) => f.status !== "removed" && TEST.test(f.filename));
  const tested = (f) => {
    const own = path.posix.basename(f.filename).replace(/\..*$/, "");
    // Every folder has one of these, so the name of the folder has to be there too.
    const said = /^(index|main|mod|lib|utils?|helpers?|__init__)$/i.test(own) ? path.posix.join(path.posix.basename(path.posix.dirname(f.filename)), own) : own;
    const word = new RegExp(`(?<!\\w)${said.replace(/[^\w/]/g, "\\$&")}(?!\\w)`, "i");
    return tests.some((t) => path.posix.basename(t.filename).toLowerCase().includes(said.toLowerCase()) || word.test(t.patch ?? ""));
  };
  const untested = read.filter((f) => kindOf(f).id === "logic" && !careful.has(f) && f.additions >= SMALL && !tested(f));
  if (untested.length) care.push({ say: tests.length ? "Code that no changed test names" : "Code, and no test was changed", files: untested });
  return { steps, reasons, care, read };
}

const short = (s) => (s.length > 90 ? `…${s.slice(-89)}` : s);
const files = (n) => (n === 1 ? "1 file" : `${n} files`);
const lines = (some) => `+${sum(some, "additions")} −${sum(some, "deletions")}`;

/** What the comment says. Null when the pull request is small, and nobody wrote a page about it. */
export function comment({ files: changed, tour, repo, open, url, head, least, skim, total = changed.length }) {
  const small = changed.length < least;
  if (small && !tour) return null;
  /** The difference of a file in the pull request. GitHub calls its place by a hash of the path. */
  const to = (f, folder) => {
    const inside = !folder || folder === "." ? f.filename : path.posix.relative(folder, f.filename);
    return `[${name(short(inside))}](${url}/files#diff-${createHash("sha256").update(f.filename).digest("hex")})`;
  };
  const some = (list, folder) => `${list.slice(0, NAMES).map((f) => to(f, folder)).join(", ")}${list.length > NAMES ? ` and ${list.length - NAMES} more` : ""}`;
  const out = [MARK];
  if (tour) {
    const at = open ? link({ repo, file: tour.file, ref: tour.ref, open, tour: true }) : link({ repo, file: tour.file, ref: tour.version, open });
    const old = !tour.commit ? " It does not say for which commit it was written." : head.startsWith(tour.commit) ? "" : ` It was written for ${tour.commit.slice(0, 7)}, so what was pushed after that is not in it.`;
    out.push(`**[Take the tour](${at})**: what this pull request changes, and why.${old}`, "");
  }
  if (small) return [...out, `<sub>[Md2Magic](${SITE}/docs/explain)</sub>`].join("\n");

  const { steps, reasons, care, read } = explain(changed, skim);
  const rest = changed.length - read.length;
  const first = steps[0]?.files[0];
  const missing = total > changed.length ? ` GitHub lists only ${changed.length} of ${total} files.` : "";
  const start = first ? ` Start with ${to(first)}.` : "";
  const count = rest ? `${files(changed.length)}: ${read.length || "none"} to read (${lines(read)}), and ${rest} to skim.` : `${files(changed.length)} to read (${lines(read)}).`;
  const row = (s, i) => `${i + 1}. **${s.kind}**${s.folder && s.folder !== "." ? ` in ${name(short(s.folder))}` : ""}, ${files(s.files.length)}, ${lines(s.files)}: ${some(s.files, s.folder)}`;
  const rows = steps.map(row);
  const fold = (title, body) => ["<details>", `<summary>${title}</summary>`, "", ...body, "", "</details>", ""];
  out.push(`**${count}**${missing}${start}`, "");
  if (rows.length) out.push(...rows.slice(0, STEPS), "");
  if (care.length) out.push("**Look closely**", "", ...care.map((c) => `- ${c.say}: ${some(c.files)}`), "");
  if (rows.length > STEPS) out.push(...fold(`${rows.length - STEPS} more ${rows.length - STEPS === 1 ? "step" : "steps"}`, rows.slice(STEPS)));
  if (reasons.length) out.push(...fold(`${files(rest)} to skim`, reasons.map((r) => `- ${r.say}: ${some(r.files)}`)));
  out.push(`<sub>At ${head.slice(0, 7)}. Sorted by the names of the files only, so look for yourself. ${tour ? "Made with" : "A tour of it can be written with your own AI:"} [Md2Magic](${SITE}/docs/explain)</sub>`);
  return out.join("\n");
}
