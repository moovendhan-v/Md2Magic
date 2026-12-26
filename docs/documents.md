# Documents with md2docs

md2docs turns Markdown into a designed Word, PDF or HTML document. You write the text, and a template decides how it looks.

[Open md2docs](https://docs.md2magic.cybertechmind.com/app)

## The top of the file

All lines are optional. The cover, the header and the footer print them.

```yaml
---
app: md2docs
title: Payments runbook
subtitle: Platform team
author: Sam Lee
organization: Acme
date: 1 March 2027
version: 1.2
template: editorial
cover: true
---
```

## Text

| Write | Get |
| --- | --- |
| `# Title`, `## Section` … `######` | Headings |
| `**bold**`, `*italic*`, `~~struck~~`, `` `code` `` | Text styles |
| `- item`, `1. item`, two more spaces to nest | Lists |
| `- [x] done`, `- [ ] open` | Task lists |
| `[text](https://…)`, `[text](#a-heading)` | Links |
| `![name](picture.png)` | A picture |
| `a[^1]` and later `[^1]: The note` | A footnote |

Tables take `:---`, `:---:` and `---:` to align a column. Code blocks name their language after the backticks.

A line break inside a paragraph is kept. Write each paragraph on one line if you want it to flow over the width of the page.

## More than Markdown

| Write | Get |
| --- | --- |
| `[TOC]` on its own line | A table of contents |
| `<!-- pagebreak -->` on its own line | A new page |
| `$E = mc^2$` in a sentence, `$$ … $$` on its own | Formulas, in LaTeX |
| A code block marked `mermaid` | A Mermaid diagram |
| `> [!NOTE] Title`, then lines with `>` | A callout |

Callouts can be `NOTE`, `TIP`, `IMPORTANT`, `WARNING` or `CAUTION`:

```md
> [!WARNING] Do not retry by hand
> A second attempt can charge the customer twice.
```

## Templates

There are 33 built-in templates, such as `boardroom`, `editorial`, `technical`, `modern` and `academic`. Name one with `template:` in the file, or choose it in the app.

To use your own design:

- Click any part of the page to change its colours, type and spacing, then save the result as a template.
- Load a `.docx` or `.dotx` to take over its fonts, colours, margins and header.
- Put `md2docs.template.json` into your repository. The command line, the GitHub Action and the VS Code extension use the nearest one, in the file's folder or above.

A template file only names what differs from a built-in one:

```json
{
  "name": "Acme",
  "base": "editorial",
  "styles": { "heading": { "color": "#1d4ed8" }, "code": { "bg": "#f1f5f9" } }
}
```

## Export and share

- **Word** makes a real `.docx` that you can edit.
- **PDF** and **HTML** look like the preview.
- **Compact** makes the document take fewer pages.
- **Share** packs the document into a link, after the `#`. That part of an address is never sent to a server. A password and an expiry date are optional. Pictures stored on your computer are not included.

To export without the app, see [Command line and CI](command-line.md).
