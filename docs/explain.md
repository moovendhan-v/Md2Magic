# Where do I start?

Two pains, and a page for each: a pull request with 40 files, and a repository that is new to you.

| | What you get | Needs AI? |
| --- | --- | --- |
| A comment on each pull request | An order to read the files in, and what to look at closely | No |
| A tour of a pull request | What changed and why, as a page that is read aloud | Your own |
| A tour of a repository | How it works, for people on their first day | Your own |

Your own AI means Claude Code or another tool that you already use. Md2Magic asks for no key, and runs no AI for this.

## A comment that says where to start
<!-- covers: explain -->

> **34 files: 32 to read (+1307 −85), and 2 to skim.** Start with `apps/server/src/pages.controller.ts`.
>
> 1. **Logic** in `apps/server/src`, 6 files, +193 −10: `pages.controller.ts`, `app.ts`, `gateway.ts` and 3 more
> 2. **Interface** in `apps/web/src/components`, 9 files, +556 −23: `board.tsx`, `learn.tsx` and 7 more
> 3. **Tests** in `apps/server/test`, 1 file, +64 −0: `hub.test.mjs`

This one is shortened. Each name leads to the changes in that file.

Put this file in your repository as `.github/workflows/explain.yml`. It works from the next pull request on, without a setting or a key.

```yaml
name: Explain
on: pull_request
permissions:
  contents: read
  pull-requests: write

jobs:
  explain:
    runs-on: ubuntu-latest
    steps:
      - uses: moovendhan-v/Md2Magic/explain@main
```

It goes by simple rules, so the same pull request always gets the same answer:

- **The order.** Types and data, logic, interface, setup, tests, documents. In each, the folder with the most changed lines is first.
- **Look closely.** Migrations of a database, workflows, lists of dependencies, and code that no changed test names.
- **To skim.** Lock files, pictures, deleted files, files that were only moved, and what a tool made, such as `dist`, `vendor` and `*.min.js`.

The rules know names of files, not what is in them. A file can be in the wrong place, so look for yourself.

| Setting | What it does |
| --- | --- |
| `min-files` | Nothing is said about a pull request with fewer files. Without it, 6 |
| `skim` | More files to skim, as patterns, one per line, such as `src/api/client/**` |
| `branch` | Where tours are kept. Without it, `md2magic-explain` |

- **Pull requests from forks** get the list in the summary of the run, and no comment: there, GitHub only lets a workflow read.
- **Is it safe?** It asks GitHub for the list of changed files and for the tour, and never downloads or runs what is in the pull request. Nothing is sent to Md2Magic. To be sure that the action itself does not change, write the ID of a commit instead of `main`.

## A tour of your pull request
<!-- covers: skills/md2magic/explain.md -->

Who wrote a change knows best why. With the [Md2Magic skill](ai-tools.md), your assistant writes that down as a page: what changed and why, a diagram of before and after, where to start reading, and the risks. In Claude Code, on your branch:

```text
Explain this pull request with md2magic
```

You see the page first. If you say yes, it is saved as `pr-<number>.md` on `md2magic-explain`, a branch of its own in your repository. The pull request itself gets no extra file.

- **The comment above links to it first,** with **Take the tour**, after the next push or when you run the check again. It also does that for small pull requests.
- **When the page is older** than the newest commit, the comment says so. Ask your assistant to update it.
- **Who can read it?** Everyone who can read the repository. For a private one, the link opens after a login with GitHub.
- **From a fork,** you usually can't push to that branch. Ask your assistant for a short link instead.
- Do not merge the branch. GitHub may offer that after a push, and you can ignore it. To remove all pages, delete the branch. Some hosts build every branch. If yours does, leave `md2magic-explain` out in its settings.

## A tour for new people

In Claude Code, in your repository:

```text
Write a start-here page for this repository with md2magic
```

You get `docs/start-here.md`: the main parts as a diagram, how one real request travels through the code, how to run it, where to change what, and a few questions to check yourself. Read it before you commit it, since you know the code better than your assistant.

[Take the tour of Md2Magic itself](https://md2magic.cybertechmind.com/view?repo=moovendhan-v/Md2Magic&file=START-HERE.md&tour), which was made this way.

- **It stays true.** Each topic says which code it describes, and the [docs check](docs-check.md) asks about it when that code changes.
- **People find it.** Your assistant offers a [badge for your README](github.md), which opens the page with its tour.

If you added the skill before this was there, run the [command](ai-tools.md) for it again.
