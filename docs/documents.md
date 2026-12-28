# Documents with md2docs

md2docs turns Markdown into a designed Word, PDF or HTML document. You write the text, and a template decides how it looks.

[Open md2docs](https://docs.md2magic.cybertechmind.com/app)

## The app

The home page shows your documents as small pages. Start with an empty one, with a ready document such as a runbook or a report, or open a file you have. `Ctrl K` finds any of them by name or by a word inside.

- **Text and page.** You write on the left and see the finished page on the right. Drag the line between them, or hide the text.
- **Click the page.** A click on a title, a table or a paragraph opens a small toolbar to change its size and colour, for all of its kind or for just that one.
- **Design.** Templates, one colour for everything, the font, the page and its margins. Every other setting is under **More options**.
- **Export.** Word, PDF or HTML. It also says when a link, a picture or a diagram is broken.

Documents are kept in your browser, each with its own design. Clearing the browser's data removes them, so keep important ones in a GitHub repository: sign in, and your repositories stand at the left.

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
| A code block marked `architecture` | An architecture diagram with cloud icons |
| A code block marked `mermaid` | A Mermaid diagram |
| `> [!NOTE] Title`, then lines with `>` | A callout |

Callouts can be `NOTE`, `TIP`, `IMPORTANT`, `WARNING` or `CAUTION`:

```md
> [!WARNING] Do not retry by hand
> A second attempt can charge the customer twice.
```

## Pages for clients

These lines at the top of the file set up the pages:

```yaml
template: Client Proposal
page: landscape
margin: narrow
footer: "{{title}} · {{date}} | Confidential · Page {{page}}"
```

`page` is `landscape` or `portrait`, `margin` is `narrow`, `normal` or `wide`. `header` and `footer` take what stands left and right, with `|` between, or `none`. They know `{{title}}`, `{{date}}`, `{{author}}`, `{{organization}}`, `{{version}}`, `{{page}}` and `{{totalPages}}`.

## Layout blocks

A block starts with `:::` and its name, and ends with `:::` on its own line. Blocks can stand inside `columns` and `panel`.

| Write | Get |
| --- | --- |
| `::: lead` | The grey line under a title |
| `::: steps` | Numbered cards, from a list: `1. **Ask** What happens first.` |
| `::: flow` | The same, with arrows between |
| `::: figures` | Big numbers, from a list: `- **$40** Storage \| per month` |
| `::: columns` | Columns, with `+++` on its own line between them. `::: columns 2:1` sets their widths |
| `::: panel Title \| small text` | A box. `[blue]` at the end of the line tints it |
| `::: small`, `::: center` | Small print, and a centred caption |

`[blue]`, `[green]`, `[teal]`, `[orange]`, `[red]`, `[purple]`, `[gray]` or a colour such as `[#0f766e]` also works for `steps`, `flow` and `figures`. Leave out the backslash when you write `|`.

In a table, `==first cell==` lifts the whole row out. 🟢 🔵 🟠 🔴 are drawn as coloured dots.

```md
::: columns
::: panel What you pay for | per month
::: figures
- **$24** Safety | checks
- **$18** Chat | and memory
:::
:::
+++
### Please note

- These are examples.
:::
```

The app has a whole example to start from: **Insert → Example: client proposal**.

## Architecture diagrams

A code block marked `architecture` is drawn as a picture, in the preview and in every export. Nothing else is needed for it, and nothing is sent anywhere.

````md
```architecture
staff "Staff | signed in" [icon: users]

group app "Our system | keeps the data" [color: blue] {
  row {
    chat "Chat panel | in the app" [icon: chat]
    api "Backend | login, permission" [icon: aws-fargate, style: new]
  }
  row {
    audit "Audit record" [icon: aws-dynamodb]
    live "Live data" [icon: aws-aurora, style: planned, badge: "Release 2"]
  }
}

1. staff <-> chat
2. chat <-> api
3. api -> audit
3. api -> live

legend "New or changed" [style: new]
legend "**1** Ask   **2** Check   **3** Record"
```
````

It is the language of [md2arch](diagrams.md), and a diagram can move between the two. A block marked `md2arch` is drawn as well, unless it is an ERD or a sequence diagram.

**Boxes.** `id "Name | small text | next line" [icon: …]`. The small text takes `**bold**`. `style: new` gives a thick green border, `style: planned` a dashed orange one, and `badge: "…"` a label on the border. `shape` is `box`, `pill`, `diamond`, `cylinder`, `text` or `person`. `width`, `under: other` and `beside: other` place a box exactly.

**Icons.** The names of [md2arch](https://md2arch.cybertechmind.com/icons.txt), such as `aws-lambda` or `postgres`, and `chat`, `git`, `browser`, `search`, `bell`, `chart`, `settings`, `calendar`, `card`, `folder`, `bot`, `code`, `phone`, `cart`, `document`.

**Groups.** `group id "Name | small text" [color: blue] { … }`. `style` is `panel`, `outline`, `frame`, `dashed` or `band`. `kind: aws`, `region`, `vpc`, `public` or `private` draws the frame and the corner sign that AWS diagrams have.

**Places.** Boxes follow the way the lines go. Put them into `row { … }` and `column { … }` to say it yourself; `row [align: start]` moves a row to one side.

**Lines.** `->`, `-->` (dashed) and `<->`, with a number in front and a text after a colon: `2. api -> db : SQL`. `4, 6.` puts two numbers into one mark, and `1+6.` puts two marks beside each other. `[color: #16a34a, from: right, to: top]` at the end changes a line.

**Styles.** `style: dark-glow` inside the block draws it in one of ten styles. `diagrams: dark-glow` at the top of the file does it for all of its diagrams. The boxes and lines stay the same text.

| Style | Good for |
| --- | --- |
| `client-clean` | Proposals and solution designs |
| `aws-frames` | Cloud architecture, for engineers |
| `dark-glow` | Talks, videos and developer pages |
| `hand-sketch` | Blog posts, workshops and first ideas |
| `colour-bands` | An overview for managers |
| `mono-line` | Papers, books and print |
| `blueprint` | Networks, sites and infrastructure plans |
| `pastel-flow` | Onboarding, journeys and start-up decks |
| `swim-lanes` | A process that several teams share |
| `icon-story` | Social posts and lessons |

[See all ten](https://md2docs.cybertechmind.com/#diagrams). With the [skill](ai-tools.md), your AI picks the style from what the document is for.

## Templates

There are 34 built-in templates, such as `proposal`, `boardroom`, `editorial`, `technical`, `modern` and `academic`. Name one with `template:` in the file, or choose it under **Design**.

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
