// What both actions ask of GitHub's API. Nothing from a pull request is checked out or run.
import { readFileSync } from "node:fs";

const { GITHUB_API_URL: API, GITHUB_REPOSITORY: REPO, GITHUB_EVENT_PATH } = process.env;

export async function api(path, { method = "GET", body } = {}) {
  const res = await fetch(`${API}/repos/${REPO}/${path}`, {
    method,
    headers: { authorization: `Bearer ${process.env.INPUT_TOKEN}`, accept: "application/vnd.github+json", "x-github-api-version": "2022-11-28" },
    body: body && JSON.stringify(body),
  });
  if (!res.ok) throw Object.assign(new Error(`${method} ${path}: GitHub answered ${res.status}`), { status: res.status });
  return res.status === 204 ? null : res.json();
}
export async function all(path) {
  const found = [];
  // GitHub lists at most 3000 files of a pull request.
  for (let page = 1; page <= 30; page++) {
    const some = await api(`${path}?per_page=100&page=${page}`);
    found.push(...some);
    if (some.length < 100) break;
  }
  return found;
}

/** The pull request that this run is about. Null when its repository is gone. */
export function pullRequest() {
  const { pull_request: pull } = JSON.parse(readFileSync(GITHUB_EVENT_PATH, "utf8"));
  if (!pull) throw new Error("This action is for pull requests. Use it with \"on: pull_request\".");
  if (pull.head.repo) return pull;
  console.log("The repository of this pull request is gone, so there is nothing to show.");
  return null;
}
/** Where the branch began. Without it, what others did since would look like a change of this pull request. */
export const beganAt = (pull) => api(`compare/${pull.base.sha}...${pull.head.sha}?per_page=1`).then((c) => c.merge_base_commit.sha, () => pull.base.sha);

/** Only a comment that a bot wrote is the action's own: others can write the same mark. */
export const ownComment = async (pull, mark) => (await all(`issues/${pull.number}/comments`)).find((c) => c.user?.type === "Bot" && c.body?.startsWith(mark));

/** One comment, which is kept up to date, and goes when there is nothing to say. */
export async function keepComment(pull, mine, body) {
  try {
    if (!body) {
      if (mine) await api(`issues/comments/${mine.id}`, { method: "DELETE" });
    } else if (!mine) await api(`issues/${pull.number}/comments`, { method: "POST", body: { body } });
    else if (mine.body !== body) await api(`issues/comments/${mine.id}`, { method: "PATCH", body: { body } });
  } catch (err) {
    if (err.status !== 403) throw err;
    console.log("::warning::The comment could not be written, so it is in the summary of this run. GitHub only allows reading for pull requests from forks. For others, give the job \"permissions: pull-requests: write\".");
  }
}
