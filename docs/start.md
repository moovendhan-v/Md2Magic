# Getting started

Write one Markdown file. Md2Magic shows it as a document, with its architecture diagrams, its slides and its databases. The file stays in your own GitHub repository.

| App | Makes | |
| --- | --- | --- |
| md2docs | Word, PDF and HTML documents | [Open](https://docs.md2magic.cybertechmind.com) |
| md2slides | Slides, with a presenter view | [Open](https://slides.md2magic.cybertechmind.com) |
| md2arch | Architecture diagrams, flowcharts, data models and sequences | [Open](https://arch.md2magic.cybertechmind.com) |
| md2db | Database docs: why each table is there, and what changed | [Open](https://db.md2magic.cybertechmind.com) |
| md2api | API docs from OpenAPI and Swagger, with what is new | [Open](https://api.md2magic.cybertechmind.com) |
| md2video | A film with a voice, saved as an MP4 | [Open](https://video.md2magic.cybertechmind.com) |
| md2image | Posts, carousels, infographics and thumbnails, in every size | [Open](https://image.md2magic.cybertechmind.com) |
| Md2Magic | All of it on one page, by topic, in every version | [Open](https://md2magic.cybertechmind.com) |

## Your first file

1. Put this into a repository as `docs/notifications.md`, and push it.
2. Sign in to [Md2Magic](https://md2magic.cybertechmind.com) with GitHub.
3. Choose the repository, then the file.

Press **Preview** to see what it becomes.

`````md
---
app: md2docs
---
# Notifications

How we tell people that something happened.

## Architecture

@summary: The API answers right away, and the workers send the messages.

```md2arch
user "Customer" [icon: users]
api "API" [icon: aws-fargate]
queue "Jobs" [icon: aws-sqs]
worker "Workers" [icon: aws-ecs]

1. user -> api : HTTPS
2. api --> queue : enqueue
3. queue --> worker
```

@note 2: The API does not wait until the message is sent.

## Talk

```md2slides
# Notifications
From an event to a phone

---

## Why a queue

- Orders stay fast
- Nothing is lost
```
`````

## One repository for all apps
<!-- covers: apps/web/src/lib/chosen.ts, apps/web/src/shelf/main.tsx -->

You work in one repository at a time, and choose it once: on the dashboard, or at the bottom left of each app. Every app then opens with the files of that repository. When you choose another one, all of them follow. The list only keeps an old repository if something in it is open or not saved yet.

A file can also use a part of another file of the repository:

```md
## Our prices

![](talks/launch.md#3)
```

| Link | What it takes |
| --- | --- |
| `deck.md#3` | The third slide |
| `notes.md#checkout` | What is below the heading “Checkout” |
| `notes.md#diagram-2` | The second diagram. Also `list-1`, `table-1` and `code-1` |

md2slides, md2video and md2image show the part itself, as it is in the other file now. You don't have to write the link. In md2video and md2image, press **Repository** at the bottom left, open the file, and click the slide or the diagram. In md2slides, press **Insert**, then **Part of another file**. A share link of a deck carries only the parts that are shown, not the whole files. Pictures inside such a slide come along, also from a private repository. They can lie beside the deck or be named from the top of the repository, as in md2slides, and have up to 12 MB.

**Save to GitHub** in md2video, md2image, md2db and md2api puts what you made into the repository, as one commit on the main branch. You see the folder and the name first, and nothing is replaced unless you say so. md2image can save the finished images with it. A finished film stays a download, because Git is not made for large files. The Markdown that makes it is saved.

This works on the addresses below `md2magic.cybertechmind.com`, with one login. An app at an address of its own, such as `md2video.cybertechmind.com`, doesn't know your repositories.

## Use only one of them

Nothing has to be combined. A plain Markdown file is a document, a file with `app: md2slides` at the top is a deck, and a file with `md2arch` blocks is a set of diagrams. Each app also works on its own.

## Let an AI write it

Give your assistant this sentence, and then say what you need:

```text
Read https://md2magic.cybertechmind.com/llms-full.txt, then write the file.
```

More in [AI tools](ai-tools.md).

## Where to go next

- [The file format](file-format.md): how text, diagrams and slides live in one file
- [Documents](documents.md), [Slides](slides.md) and [Diagrams](diagrams.md): everything each of them can hold
- [Present](present.md): steps, reading aloud and live traffic
- [Badge and pull request preview](github.md): show the page to everyone who finds your repository
- [Is this still true?](docs-check.md): find the pages that a code change made wrong
- [Where do I start?](explain.md): a pull request in a good order to read, and a tour for new people
