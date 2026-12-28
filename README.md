# md2docs

**Write Markdown, get a designed Word or PDF document.** Choose one of 34 templates, click any part of the page to restyle it, and download a real `.docx`, a PDF or HTML. It works in the browser, in VS Code, in a terminal and in GitHub Actions.

[![The editor: Markdown on the left, the finished page on the right](.github/media/editor.webp)](https://md2docs.cybertechmind.com/app)

[**Open the editor**](https://md2docs.cybertechmind.com/app) (no login) · [Documentation](https://md2magic.cybertechmind.com/docs/documents)

## What it does

- **Word that stays Word.** Headings, tables, lists and footnotes can be edited in Word.
- **Your own design.** Start from a template, click what you want to change, or take the design of a Word file you have.
- **Documents for clients.** Architecture diagrams with cloud icons, columns, numbered steps, big figures and landscape pages, all written as text. One line, such as `style: dark-glow`, draws a diagram in one of [ten styles](public/examples/diagram-styles.md).
- **More than Markdown.** Formulas, Mermaid diagrams, callouts, a table of contents, a cover, headers and footers.
- **It stays with you.** Documents are made and kept in your browser, each with its own design. Signing in with GitHub is only needed to open and commit files there.

[A solution design for a client](public/examples/solution-design.md), and [a longer example of a document](examples/profile.md)

## Compact Mode

**Design → Compact** tightens margins, spacing and type and shrinks pictures, so a document takes fewer pages. PDF, Word, HTML and share links follow it.

## Share Links

**Share** packs the document and its design into a view-only link (`/#share=…`). The part after `#` is never sent to a server. Expiry and a password are optional; images stored on your computer are not included.

## CLI Tool

`md2Docs` now includes a command-line interface, allowing you to convert Markdown to styled Word documents directly from your terminal!

```bash
# Convert a markdown file to Word
npx -y github:moovendhan-v/md2Docs input.md -o output.docx

# Use a specific template (e.g., boardroom, editorial, technical, modern, academic)
npx -y github:moovendhan-v/md2Docs input.md -t modern -o output.docx
```

Keep the `github:` part: the package called `md2docs` on npm is by somebody else, and does something different.

The CLI embeds PNG, JPEG and GIF images and architecture diagrams. Mermaid diagrams need a browser, so they appear as source code; use the web app or the VS Code extension to export them as pictures.

## Documentation

[How to write documents](https://md2magic.cybertechmind.com/docs/documents), and the [command line and GitHub Action](https://md2magic.cybertechmind.com/docs/command-line). AI tools read [`llms-full.txt`](public/llms-full.txt).

## Tests

```bash
npm test
```

## GitHub sync (website)

Opens Markdown from a repository and commits it back. It needs a GitHub OAuth app:

1. GitHub → Settings → Developer settings → OAuth Apps → **New OAuth App**.
   Homepage `https://md2docs.cybertechmind.com`, callback `https://md2docs.cybertechmind.com/api/auth/github/callback`.
2. Put the app's client ID in `wrangler.jsonc` under `vars` (it isn't secret).
3. On the Cloudflare Worker `md2docx` → Settings → Runtime variables and secrets, add two **secrets**:
   `GITHUB_CLIENT_SECRET` and `SESSION_SECRET` (any long random text).

Without them the GitHub button stays hidden.

## Document details in the file

Start a Markdown file with these lines (all optional):

```
---
title: Quarterly Report
subtitle: Platform team
author: Sam Lee
organization: Acme
date: 1 March 2027
version: 1.2
template: Editorial
cover: true
---
```

Headers, footers, the cover page and `{{title}}` / `{{date}}` in designed
templates use them. `template` is a built-in or saved template's name.

## Pictures

Paste or drop a picture into the web editor. It is kept in your browser and
linked as `images/pasted-….png`; pushing to GitHub commits it beside the
document, and share links carry it inside the link.

## One document from a folder

With GitHub connected, the icon beside a folder or repository opens all its
Markdown files as one document, in name order and each on a new page, ready to
export. The first file's details apply to the whole document.

## Export from GitHub Actions

Turn a repository's Markdown into Word or PDF on each release, with your
`md2docs.template.json` (logo, borders and watermark included):

```yaml
name: Documents
on:
  release:
    types: [published]
permissions:
  contents: write
jobs:
  export:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: moovendhan-v/md2docs@main
        with:
          files: docs/**/*.md
          formats: docx,pdf
      - name: Attach to the release
        run: find md2docs-out -type f -exec gh release upload "$TAG" {} --clobber \;
        env:
          GH_TOKEN: ${{ github.token }}
          TAG: ${{ github.event.release.tag_name }}
```

Each file uses the nearest `md2docs.template.json` in its folder or above; the
lines at the top of a file can name a different template.

## File history

With a GitHub file open, the clock icon beside its name lists its last 30
commits on the current branch. Pick one to read it, and restore it as an
uncommitted edit.

## Check before export

The PDF, Word and HTML buttons first look for pictures that don't load, links
to missing headings, footnotes without text, and diagrams or formulas with
errors. Any found are listed, with the option to export anyway.

## Changes before commit

In the Commit window, click a file's name to see the lines added and removed.

## Part of Md2Magic

[Md2Magic](https://md2magic.cybertechmind.com) shows documents, slides, diagrams and databases of one Markdown file on one page, and reads it aloud. Its apps also work alone: [md2slides](https://github.com/moovendhan-v/md2-slides), [md2arch](https://github.com/moovendhan-v/md2arcch), [md2db](https://github.com/moovendhan-v/md2db), [md2api](https://github.com/moovendhan-v/md2api).

## Licence

[MIT](LICENSE). The letters in some diagram styles are from Caveat, Nunito and Barlow Condensed ([SIL Open Font License 1.1](https://openfontlicense.org)). Names, logos and icons of other companies belong to them, and their own terms apply.
[How to contribute](CONTRIBUTING.md) and [how to report a security problem](SECURITY.md).
