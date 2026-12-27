// Comments on a pull request with links to its pages. It only asks GitHub's API: nothing from the pull request is checked
// out or run, so it is safe with "pull_request_target".
import { appendFileSync, readFileSync } from "node:fs";
import { comment, MARK } from "./lib.mjs";

const { GITHUB_API_URL: API, GITHUB_REPOSITORY: REPO, GITHUB_EVENT_PATH, GITHUB_STEP_SUMMARY } = process.env;
const token = process.env.INPUT_TOKEN;

async function api(path, { method = "GET", body } = {}) {
  const res = await fetch(`${API}/repos/${REPO}/${path}`, {
    method,
    headers: { authorization: `Bearer ${token}`, accept: "application/vnd.github+json", "x-github-api-version": "2022-11-28" },
    body: body && JSON.stringify(body),
  });
  if (!res.ok) throw Object.assign(new Error(`${method} ${path}: GitHub answered ${res.status}`), { status: res.status });
  return res.status === 204 ? null : res.json();
}
async function all(path) {
  const found = [];
  // GitHub lists at most 3000 files of a pull request.
  for (let page = 1; page <= 30; page++) {
    const some = await api(`${path}?per_page=100&page=${page}`);
    found.push(...some);
    if (some.length < 100) break;
  }
  return found;
}

const { pull_request: pull } = JSON.parse(readFileSync(GITHUB_EVENT_PATH, "utf8"));
if (!pull) throw new Error("This action is for pull requests. Use it with \"on: pull_request_target\".");
if (!pull.head.repo) {
  console.log("The repository of this pull request is gone, so there is nothing to show.");
  process.exit(0);
}

const ref = pull.head.sha;
// Where the branch began. Without it, what others did since would look like a change of this pull request.
const base = await api(`compare/${pull.base.sha}...${ref}?per_page=1`).then((c) => c.merge_base_commit.sha, () => pull.base.sha);
const body = comment({ files: await all(`pulls/${pull.number}/files`), patterns: process.env.INPUT_FILES, repo: pull.head.repo.full_name, ref, base, open: !pull.head.repo.private });
if (body && GITHUB_STEP_SUMMARY) appendFileSync(GITHUB_STEP_SUMMARY, `${body}\n`);

// Only a comment that a bot wrote is its own: others can write the same mark.
const mine = (await all(`issues/${pull.number}/comments`)).find((c) => c.user?.type === "Bot" && c.body?.startsWith(MARK));
try {
  if (!body) {
    if (mine) await api(`issues/comments/${mine.id}`, { method: "DELETE" });
    console.log("No Markdown page was changed.");
  } else if (!mine) await api(`issues/${pull.number}/comments`, { method: "POST", body: { body } });
  else if (mine.body !== body) await api(`issues/comments/${mine.id}`, { method: "PATCH", body: { body } });
} catch (err) {
  if (err.status !== 403) throw err;
  console.log("::warning::The comment could not be written. Give the job \"permissions: pull-requests: write\", and use \"on: pull_request_target\" for pull requests from forks. The links are in the summary of this run.");
}
