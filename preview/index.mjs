// Comments on a pull request with links to its pages. It only asks GitHub's API: nothing from the pull request is checked
// out or run.
import { appendFileSync } from "node:fs";
import { all, beganAt, keepComment, ownComment, pullRequest } from "./github.mjs";
import { comment, MARK } from "./lib.mjs";

const { GITHUB_STEP_SUMMARY, INPUT_FILES } = process.env;
const pull = pullRequest();
if (pull) {
  const ref = pull.head.sha;
  const body = comment({ files: await all(`pulls/${pull.number}/files`), patterns: INPUT_FILES, repo: pull.head.repo.full_name, ref, base: await beganAt(pull), open: !pull.head.repo.private });
  if (body && GITHUB_STEP_SUMMARY) appendFileSync(GITHUB_STEP_SUMMARY, `${body}\n`);
  if (!body) console.log("No Markdown page was changed.");
  await keepComment(pull, await ownComment(pull, MARK), body);
}
