# Is this still true?

Code changes, and the page that explains it stays as it was. This check finds those pages while the change is still a pull request. It is free, and needs no account with Md2Magic.

When a pull request changes code that a topic describes, and nobody touched the topic, a comment asks:

> **2 topics describe code that this pull request changes. Are they still true?**
>
> - [ ] **How an order is saved** in `docs/orders.md` describes `src/orders/save.ts`
> - [ ] **The worker** in `README.md` names `src/worker.ts`, which is now `src/jobs/worker.ts`

- **Update the topic**, and it leaves the list with the next push.
- **Or tick it**, if it is still true. The tick stays until that code changes again.
- **Or let your AI do it.** The comment holds a text to copy into Claude Code or another tool, with the topics and the files to compare.

## Add it

Put this file in your repository as `.github/workflows/docs-check.yml`. It works from the next pull request on, without a setting or a key.

```yaml
name: Docs check
on: pull_request
permissions:
  contents: read
  pull-requests: write

jobs:
  docs-check:
    runs-on: ubuntu-latest
    steps:
      - uses: moovendhan-v/Md2Magic/check@main
```

## Say what a topic describes

Without anything more, a topic counts as soon as it names a file in its text: `` `src/worker.ts` ``, or a link to it. To say it yourself, put a line below the heading. Nobody sees it on the page, on GitHub or in the tour.

```md
## How an order is saved
<!-- covers: src/orders, deploy/orders-*.yml, !src/orders/test -->
```

| You write | It means |
| --- | --- |
| `src/orders` | The file, or all that is in the folder |
| `deploy/*.yml` | Files that fit the pattern |
| `!src/orders/test` | Not these |

For a whole file, write `covers: src/orders` in its front matter. Then any change to the text of the file counts as an update.

## What it does with each change

| The pull request | The comment |
| --- | --- |
| Changes a file that a topic covers or names | Asks about the topic, unless the topic was changed too |
| Moves or deletes a file that a topic names | Always tells, since that name is wrong now |
| Changes `package.json` or a lock file | Only asks where `covers` says so |
| Changes only pages | Says nothing |

It compares names and changes. It can't tell whether a sentence is true: that is for you or your AI.

## Settings
<!-- covers: check -->

```yaml
      - uses: moovendhan-v/Md2Magic/check@main
        with:
          files: |
            docs/**/*.md
            README.md
            !docs/old/**
          mentions: false
          fail: true
```

| Setting | What it does |
| --- | --- |
| `files` | Which pages to check. Without it, all Markdown and `.arch` files, except `CHANGELOG.md` |
| `mentions` | With `false`, a changed file only counts where `covers` says so |
| `fail` | With `true`, the check is red until each topic is updated or ticked. After a tick, run the check again |

- **Pull requests from forks** get the list in the summary of the run, and no comment: there, GitHub only lets a workflow read. So ticks can't be kept there either.
- **Is it safe?** It reads pages and names of files through GitHub's API, and never runs what is in the pull request. Nothing is sent to Md2Magic. To be sure that the action itself does not change, write the ID of a commit instead of `main`.
- **Limits.** Up to 200 pages, each up to 500 KB.
