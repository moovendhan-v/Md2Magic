// Says where to start with a pull request. It only asks GitHub's API for the list of changed files, and for the page that
// the author may have written about them: nothing from the pull request is checked out or run.
import { appendFileSync } from "node:fs";
import { all, api, keepComment, ownComment, pullRequest } from "../preview/github.mjs";
import { comment, MARK, pageName, writtenFor } from "./lib.mjs";

const { GITHUB_STEP_SUMMARY, INPUT_SKIM = "", INPUT_BRANCH: BRANCH } = process.env;
const LEAST = Number(process.env["INPUT_MIN-FILES"]);

/** The page about it, on a branch of this repository. A fork can't put one there. Null when there is none. */
async function tourOf(pull) {
  const file = pageName(pull.number);
  try {
    const { object } = await api(`git/ref/heads/${BRANCH.split("/").map(encodeURIComponent).join("/")}`);
    const { content } = await api(`contents/${file}?ref=${object.sha}`);
    return { file, ref: BRANCH, version: object.sha, commit: writtenFor(Buffer.from(content, "base64").toString("utf8")) };
  } catch (err) {
    if (err.status === 404) return null;
    throw err;
  }
}

const pull = pullRequest();
if (pull) {
  const [files, tour, mine] = await Promise.all([all(`pulls/${pull.number}/files`), tourOf(pull), ownComment(pull, MARK)]);
  const { full_name: repo, private: hidden } = pull.base.repo;
  const body = comment({ files, tour, repo, open: !hidden, url: pull.html_url, head: pull.head.sha, total: pull.changed_files, least: LEAST, skim: INPUT_SKIM });
  if (body && GITHUB_STEP_SUMMARY) appendFileSync(GITHUB_STEP_SUMMARY, `${body}\n`);
  console.log(body ? `${files.length} files put in order.` : `Only ${files.length} files, so there is nothing to say.`);
  await keepComment(pull, mine, body);
}
