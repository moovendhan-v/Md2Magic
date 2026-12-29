# The file format

A Md2Magic file is ordinary Markdown. GitHub shows it, `git diff` compares it, and any editor opens it.

| In the file | What it is |
| --- | --- |
| `app: md2docs` between two `---` lines at the top | Which app the file belongs to |
| `# Title` | The name of the whole file |
| `## Heading` | A topic. People search for topics and jump to them |
| A code block marked `md2arch` | A diagram |
| A code block marked `md2slides` | Slides |
| A code block marked `dbml` | A [database](databases.md) |
| A code block marked `openapi` or `swagger` | An [API](apis.md) |
| A code block marked `quiz` | Questions for the reader |
| `runbook: true` between the `---` lines at the top | The file is a [runbook](runbooks.md), which can be run step by step, and can have [other steps for a Mac, Windows and Linux](runbooks.md) |
| A code block marked `decision` | Why something is as it is |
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
| `@down queue: ...` | In [What breaks](present.md), while the box `queue` is off | No |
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

## Questions for the reader

A block marked `quiz` asks what someone remembers. Readers answer in the topic, and after [the tour](present.md) they can go through all questions of the file.

````md
## The handshake

After it, both sides know a secret that was never sent.

```quiz
What can the router see after the handshake?
- [ ] The password
- [x] Only noise
> Both sides share a secret that was never sent.

Which of these are sent?
- [x] Both halves of the key exchange
- [x] The certificate
- [ ] The secret
```
````

- A blank line separates questions.
- A question has 2 to 6 answers. `[x]` marks a right one, and there can be more than one.
- The line with `>` explains the answer. You can leave it out.
- Put a question into the topic it is about. After a wrong answer, the result has a link to that topic.
- If something is missing, the page says what, in place of the question.

Answers stay in the open page. They are not stored or sent. Everyone who can open the file on GitHub can also see the right answers there, so this is for learning, not for an exam.

## Decisions
<!-- covers: apps/web/src/lib/decision.ts -->

A block marked `decision` says why something is as it is, for those who come later. It stands beside the diagram it is about.

````md
## Orders

```md2arch
api "Order API"
db "Orders DB" [shape: cylinder]
api -> db : Save
```

```decision
Postgres instead of DynamoDB
status: accepted
date: 2026-03-14
about: Orders DB, Order API
Why: Orders need transactions across three tables.
Instead of: DynamoDB, MySQL
But: We have to look after failover ourselves.
```
````

| Line | What it is |
| --- | --- |
| The first line | What was decided. Only this line is needed |
| `status:` | `proposed`, `accepted`, `replaced` or `rejected`. Without it, the decision counts as accepted |
| `replaced by:` | The title of the decision that came after it, or a link to another file |
| `date:` | Such as `2026-03-14` |
| `about:` | Boxes of the diagrams, by name or id, separated by commas. If two boxes have the same name, write it with its small text: `Orders | Aurora` |
| `Why:` | The reason |
| `Instead of:` | What else was looked at |
| `But:` | What it costs |

- A line that is indented goes on with the line above. A list with `-` works too.
- In a diagram on the page, a box with decisions has a small mark. Click the box to see them. Diagrams written in the language of md2slides have no marks.
- The number of decisions below the title opens all of them, the newest first. You can show only those about one box.
- [The tour](present.md) says each accepted decision and why.
- Don't change an old decision when you change your mind. Write a new one, and add `replaced by:` to the old one.
- If something can't be read, the card says what.

Is a decision still true when the code has changed? Put it into a topic with a `covers` line, and the [docs check](docs-check.md) asks about the topic when a pull request changes that code.

**Files that are one decision (ADR).** A Markdown file with the headings `Context` and `Decision`, and with a status, `Consequences` or `Considered Options`, shows its status and date below its title. A link in "Superseded by" opens the next file. You don't have to change such files. The page does not collect the decisions of a whole folder.

## Which app a file belongs to

`app` can be `md2docs`, `md2slides` or `md2arch`. Without it, the app is guessed from the content and the folder. A file that is only a deck says `app: md2slides` and has no `md2slides` block: the whole file is the deck.

## Other languages

A translation is a file of its own beside the main one, with the code of its language in the name. The main file says which there are:

```md
---
app: md2docs
languages: de, ta
---
```

| File | First lines |
| --- | --- |
| `docs/page.md` | `languages: de, ta` |
| `docs/page.de.md` | `language: de` |
| `docs/page.ta.md` | `language: ta` |

- The page then has a button to change the language, and keeps the reader at the same topic. Only languages in `languages` are offered.
- Codes are those of the web, such as `de`, `pt-BR` or `zh-Hant`. A file can name up to 30.
- If the main file isn't in English, give it a `language` too.
- Translate headings, text, tables, the names and labels in diagrams, slides, and what is said in `@summary`, `@note` and `@audio`.
- In `decision` blocks, keep words such as `status:` and `Why:`, and translate what comes after them.
- Keep the topics in the same order and number, because the reader's place is found by counting them. Keep code, links, the ids and icons in diagrams, and words such as `@note 2:` and `Note:`.
- When the main file changes, change its translations too. Nothing is translated by itself.

How it is read aloud is described in [Present, read aloud and live traffic](present.md). An example is [`examples/https.md`](https://github.com/moovendhan-v/Md2Magic/blob/main/examples/https.md) with [`examples/https.de.md`](https://github.com/moovendhan-v/Md2Magic/blob/main/examples/https.de.md).

## Lines you should not write yourself

- `![Checkout](shop.checkout.svg "md2arch")` is a picture that md2arch saves beside the file, so that GitHub shows the diagram.
- `move: +10-4`, `from:`, `to:` and `path:` in a diagram remember what a person dragged.

## Limits

- HTML is not shown on the canvas.
- Pictures on the canvas need an `https:` address.
- In a Word or PDF export, `md2arch`, `md2slides`, `quiz` and `decision` blocks appear as code. For a diagram in the export, save it in md2arch with its picture, and insert that picture with **Insert → Diagram from md2arch**.
