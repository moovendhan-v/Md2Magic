# Badge and pull request preview

People meet your file where it already is: on GitHub. Both of these are free, and need no account with Md2Magic.

## A badge for your README

[![Take a tour](https://md2magic.cybertechmind.com/_md2magic/badge.svg)](https://md2magic.cybertechmind.com/view?repo=moovendhan-v/Md2Magic&file=examples/notification-system.md&tour)

Who clicks it gets your file as a page with its diagrams and slides, and can start the tour at once. No login is needed.

Paste this into your README, and change `OWNER/NAME` and the path of the file:

```text
[![Take a tour](https://md2magic.cybertechmind.com/_md2magic/badge.svg)](https://md2magic.cybertechmind.com/view?repo=OWNER/NAME&file=docs/page.md&tour)
```

To get it ready to paste, open [View a file](https://md2magic.cybertechmind.com/view), enter the address of the file on GitHub, and press **Badge**. For your own files it is also in **Share**.

- The repository has to be public. Your visitor's browser gets the file from GitHub itself, so the page always shows the newest text. GitHub may take five minutes to hand out a change.
- If you [save the voice](shared-voice.md) with the file, the tour begins without a wait for everyone.

| In the address | What it does |
| --- | --- |
| `repo` | The repository, as `OWNER/NAME` |
| `file` | The path of the file. Without it, `README.md` |
| `ref` | A branch, a tag or a commit. Without it, the main branch |
| `base` | A commit to compare with. Changed topics are marked, with what they were before |
| `tour` | Offers the tour first |

## A preview on every pull request

When a pull request changes a Markdown file, a comment links to the page as readers will see it. Changed topics are marked, and **Before** shows what they were. The comment is updated with each push.

Put this file in your repository as `.github/workflows/preview.yml`, on the main branch. It works from the next pull request on.

```yaml
name: Preview
on:
  pull_request_target:
    paths: ["**/*.md"]
permissions:
  contents: read
  pull-requests: write

jobs:
  preview:
    runs-on: ubuntu-latest
    steps:
      - uses: moovendhan-v/Md2Magic/preview@main
```

To leave files out, name them with a `!`:

```yaml
      - uses: moovendhan-v/Md2Magic/preview@main
        with:
          files: |
            docs/**/*.md
            !docs/old/**
```

- **Is it safe?** `pull_request_target` lets it comment on pull requests from forks too. That is only dangerous for workflows that run code of the pull request. This one never downloads it: it asks GitHub which files have changed, and writes the comment. Do not add a step to this job that checks out the pull request. To be sure that the action itself does not change, write the ID of a commit instead of `main`.
- **Private repositories** get links that open after a login with GitHub.
- **What does it cost?** It takes a few seconds. Public repositories can use GitHub's standard computers for free. Private ones have free minutes each month.
