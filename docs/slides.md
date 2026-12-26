# Slides with md2slides

One Markdown file is one deck. Edit the text or click on the slide, then present it.

[Open md2slides](https://slides.md2magic.cybertechmind.com/app)

## A deck

```md
---
app: md2slides
title: Launch
accent: #60a5fa
bg: mesh
transition: fade
---
<!-- layout: center -->
^ Introducing
# Relay
Presentations as code

---

# Why teams switch

:::cards style=accent
- git-diff | Reviewable | Every change is a pull request
- code | Written fast | Markdown and variables
:::

Note: Pause after the first card.
```

- `---` on a line of its own starts the next slide.
- `^ text` is a small line above the title. The first `#` or `##` is the title, and the plain line below it the subtitle.
- `Note:` starts what only the speaker sees.
- `|||` on a line of its own starts another column.

## Blocks

Start with one of these. **Preview** draws it.

````md
## Blocks

```md2slides
## Three numbers

:::stats style=boxed
- 99.9% | Uptime
- 45 ms | Slowest answers
- 12 | Releases a week
:::

---

## How a release goes

:::flow style=pipeline
- git-branch | Merge
- check | Test
- rocket | Release
:::

---

## Requests a day

:::chart style=column
- Mon | 42
- Tue | 58
- Wed | 71
:::
```
````

| Block | Styles |
| --- | --- |
| `:::cards` | `grid`, `glass`, `outline`, `numbered`, `iconLeft`, `accent`, `quote`, `quoteLines` |
| `:::stats` | `boxed`, `plain`, `bar`, `big` |
| `:::flow` | `pipeline`, `steps`, `stack`, `hub`, `cycle`, `funnel`, `pyramid` |
| `:::timeline` | `h`, `v` |
| `:::chart` | `column`, `bar`, `line`, `donut`, `pie`, `rings` |
| `:::csv` | `table`, `bar`, `column`, `line`, also from a `.csv` file of the repository |
| `:::list` | `dot`, `check`, `number`, `boxed` |
| `:::gallery` | `grid`, `strip`, `circles`, `mosaic` |
| `:::terminal`, `:::math`, `:::counter`, `:::anim` | A shell, a formula, counting numbers, animated text |

Code blocks, tables, pictures, quotes, callouts, Mermaid and ` ```arch ` diagrams work too. The [full syntax](https://md2slides.cybertechmind.com/llms-full.txt) has every option with an example.

## Code that moves

- ` ```ts file.ts {2|3-4|all} ` lights up line 2, then lines 3 and 4, then everything, one click each.
- `magic` after the file name animates what changed since the slide before.
- `<<< @/src/file.ts#L3-12` takes the lines from the connected repository.

## Look

These lines go into the top of the file: `theme`, `mode`, `accent`, `bg`, `font`, `style`, `transition` and `animate`. `style: blueprint` is a whole design in one word, and there are 32 of them. A comment at the top of a slide changes only that slide:

```md
<!-- bg: #0b1120; titleColor: #60a5fa; align: center -->
```

Start from a finished design with **Templates**. It has decks, single slides and layouts from the community.

## Only the slides of a document

If a document has `md2slides` blocks, md2slides opens just those slides. Saving puts them back into their places, and leaves the rest of the document as it is. `<!-- slides 2: … -->` marks where the next block begins, so keep these lines.

## Export and import

- Export as PDF, PowerPoint, Markdown, or one HTML file that presents without internet. In PowerPoint each slide is a picture, with your notes in the notes pane.
- Import a `.pptx`, also from Google Slides or Keynote. You see the result, and what could not be taken over, before anything is created.
- **Share** puts the deck into the link itself, with an optional password and expiry date. Pictures from your repository are not included.

How to present is in [Present](present.md).
