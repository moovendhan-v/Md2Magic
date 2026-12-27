// Says which topics describe code that a pull request changes. It only reads through GitHub's API: nothing from the pull
// request is checked out or run.
import { appendFileSync } from "node:fs";
import { all, api, beganAt, keepComment, ownComment, pullRequest } from "../preview/github.mjs";
import { wanted } from "../preview/lib.mjs";
import { comment, MARK, stale, tickedIn } from "./lib.mjs";

/** GitHub lets a workflow ask 1000 times an hour in one repository. */
const DOCS = 200;
const LARGEST = 500_000;
const { GITHUB_STEP_SUMMARY, INPUT_FILES, INPUT_MENTIONS, INPUT_FAIL } = process.env;

const textOf = async (sha) => Buffer.from((await api(`git/blobs/${sha}`)).content, "base64").toString("utf8");
const treeOf = async (ref) => {
  const { tree, truncated } = await api(`git/trees/${ref}?recursive=1`);
  if (truncated) console.log("::warning::This repository has too many files for GitHub to list all of them, so some pages may be missing in this check.");
  return new Map(tree.filter((t) => t.type === "blob").map((t) => [t.path, t]));
};
/** Some at the same time, and not all at once. */
async function each(items, work, side = 8) {
  const out = [];
  let next = 0;
  await Promise.all(Array.from({ length: side }, async () => { while (next < items.length) { const i = next++; out[i] = await work(items[i]); } }));
  return out;
}

const pull = pullRequest();
if (pull) {
  const ref = pull.head.sha;
  const [files, base, tree, mine] = await Promise.all([all(`pulls/${pull.number}/files`), beganAt(pull), treeOf(ref), ownComment(pull, MARK)]);
  const pages = [...tree.values()].filter((t) => t.size <= LARGEST && wanted(t.path, INPUT_FILES));
  if (pages.length > DOCS) console.log(`::warning::Only the first ${DOCS} of ${pages.length} pages are checked. Choose them with "files".`);
  const changed = new Map(files.map((f) => [f.filename, f]));
  const old = pages.some((p) => ["modified", "renamed"].includes(changed.get(p.path)?.status)) ? await treeOf(base) : new Map();
  const docs = await each(pages.slice(0, DOCS), async ({ path, sha }) => {
    const f = changed.get(path);
    const was = f && old.get(f.previous_filename ?? path);
    // A new page was written with this pull request, so nothing in it is old.
    return { file: path, text: await textOf(sha), before: was ? await textOf(was.sha) : f ? "" : undefined };
  });

  const found = stale({ docs, files, tree, mentions: INPUT_MENTIONS !== "false" });
  const ticked = tickedIn(mine?.body);
  const body = comment({ found, ticked, repo: pull.head.repo.full_name, ref, open: !pull.head.repo.private });
  const left = found.filter((f) => !ticked.has(f.key));
  console.log(`${docs.length} pages checked. ${left.length} topics to look at.`);
  for (const f of left) console.log(`- ${f.file}: ${f.title}`.replace(/[\r\n]/g, " "));
  if (body && GITHUB_STEP_SUMMARY) appendFileSync(GITHUB_STEP_SUMMARY, `${body}\n`);
  await keepComment(pull, mine, body);
  if (left.length && INPUT_FAIL === "true") {
    console.log(`::error::${left.length === 1 ? "One topic describes" : `${left.length} topics describe`} code that changed. Update or tick each in the comment, then run this check again.`);
    process.exitCode = 1;
  }
}
