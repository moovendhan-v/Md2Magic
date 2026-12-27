# Badge and pull request preview

People meet your file where it already is: on GitHub. Both of these are free, and need no account with Md2Magic.

## A badge for your README
<!-- covers: apps/web/src/lib/on-github.ts -->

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
| `lang` | The language, such as `de`, if the file has [translations](file-format.md) |
| `tour` | Offers the tour first |

## A preview on every pull request
<!-- covers: preview -->

When a pull request changes a Markdown file, a comment links to the page as readers will see it. Changed topics are marked, and **Before** shows what they were. The comment is updated with each push.

Put this file in your repository as `.github/workflows/preview.yml`. It works from the next pull request on, without a setting or a key.

```yaml
name: Preview
on:
  pull_request:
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

- **Pull requests from forks** get the links in the summary of the run, under **Checks**, and no comment: there, GitHub only lets a workflow read.
- **Is it safe?** It never downloads what is in the pull request. It asks GitHub which files have changed, and writes the comment. To be sure that the action itself does not change, write the ID of a commit instead of `main`.
- **Private repositories** get links that open after a login with GitHub.
- **What does it cost?** It takes a few seconds. Public repositories can use GitHub's standard computers for free. Private ones have free minutes each month.
