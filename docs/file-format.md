# The file format

A Md2Magic file is ordinary Markdown. GitHub shows it, `git diff` compares it, and any editor opens it.

| In the file | What it is |
| --- | --- |
| `app: md2docs` between two `---` lines at the top | Which app the file belongs to |
| `# Title` | The name of the whole file |
| `## Heading` | A topic. People search for topics and jump to them |
| A code block marked `md2arch` | A diagram |
| A code block marked `md2slides` | Slides |
| Everything else | The document |

## Topics

Every `##` starts a topic. Name it after what it explains: "SMS notifications" is easier to find than "Part 3". A topic can hold text, diagrams and slides, or only one of them.

Keep a topic's heading when you edit it. Versions are compared by heading, so a renamed topic shows as a new one.

## Diagrams and what they say

Lines beside a diagram explain it when it is presented.

````md
## Checkout

@summary: The shop answers right away.

```md2arch
1. shop -> api : HTTPS
2. api --> queue : order placed
```

@note 1: The browser sends the order.
@audio 2: Now the order waits in a queue.
````

| Line | Shown | Read aloud |
| --- | --- | --- |
| `@summary: ...` | Before the first step | Yes |
| `@note 2: ...` | In step 2 | Yes |
| `@audio 2: ...` | No | In step 2, instead of the note |
| `<!-- covers: src/orders -->` | No | No. It says which code the topic describes, for the [docs check](docs-check.md) |

The language of the diagram itself is described in [Diagrams](diagrams.md).

## Slides

Slides are separated by a line with only `---`. If a slide contains code, open and close the block with four backticks, so that the code's three do not end it.

`````md
## Talk

````md2slides
# A job
What we put into the queue

---

## In code

```ts
await queue.send({ id, to: phone, text });
```

Note: Only the speaker sees this line.
````
`````

Everything a slide can hold is in [Slides](slides.md).

## Which app a file belongs to

`app` can be `md2docs`, `md2slides` or `md2arch`. Without it, the app is guessed from the content and the folder. A file that is only a deck says `app: md2slides` and has no `md2slides` block: the whole file is the deck.

## Lines you should not write yourself

- `![Checkout](shop.checkout.svg "md2arch")` is a picture that md2arch saves beside the file, so that GitHub shows the diagram.
- `move: +10-4`, `from:`, `to:` and `path:` in a diagram remember what a person dragged.

## Limits

- HTML is not shown on the canvas.
- Pictures on the canvas need an `https:` address.
- In a Word or PDF export, `md2arch` and `md2slides` blocks appear as code. For a diagram in the export, save it in md2arch with its picture, and insert that picture with **Insert → Diagram from md2arch**.
