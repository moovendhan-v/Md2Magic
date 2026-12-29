---
name: md2magic
description: Explains anything as a web page instead of a long chat answer, with text, diagrams that play step by step, slides and a spoken tour. Use when someone wants to learn or understand a topic, a codebase, a pull request or an incident ("teach me", "explain", "how does ... work", "I don't get it"), or asks for documentation, an architecture diagram, a design document, a client proposal, a runbook or a talk.
---

# Md2Magic

A long answer in a chat is hard to follow. Write one Markdown file instead. Md2Magic shows it as a page with topics, diagrams and slides, and reads it aloud. It opens in their browser, and the chat gets a short answer.

## 1. Know what they want to learn

If it is clear, start. If not, ask one question: what they know already, or what they need it for. For a codebase, read the code first. Only write what you know or have found, and say what you are not sure about.

To explain a pull request or a branch to its reviewers, or a repository to people who are new to it, also read https://md2magic.cybertechmind.com/skill-explain.md. It says what goes into these pages and where they are saved.

## 2. Read the format

Read https://md2magic.cybertechmind.com/llms-full.txt. It explains the file, with a complete example. Icon names for diagrams are at https://md2arch.cybertechmind.com/icons.txt: use only names from that list.

## 3. Write the file

For something to learn, this order works well:

1. `# Title`, then two or three sentences: what it is, and why it matters.
2. `## The problem`: what goes wrong without it, with an example from everyday work.
3. `## The big picture`: one diagram of 4 to 8 boxes with numbered steps, one `@summary:`, and a `@note` for each step. These lines are read aloud, so write them as you would say them.
4. `## Step by step`: one topic for each idea that needs more. Short text, then a table, code or a small diagram, whichever shows it best.
5. `## Common mistakes`: what people get wrong, and how to notice it.
6. `## In short`: a `md2slides` block with 4 to 6 slides.
7. Three to five questions in `quiz` blocks, each at the end of the topic it is about. The reader answers them there, and again after the tour. The format says how to write them.

A `md2arch` block on a page is plain, and follows the light or dark theme of the reader. Give it a style only when they ask for one, or when the page is for a talk or a post: one line, such as `style: dark-glow`, with a name from the list under "A document to send".

Leave out what the subject does not need. Use plain words, short sentences, and one example that runs through the whole page. Explain a term when it first appears.

For documentation or a design, use the topics of the subject itself. Where a topic describes code of the repository, write `<!-- covers: src/orders, deploy/*.yml -->` below its heading, with the real paths. Readers don't see it, and the [docs check](https://md2magic.cybertechmind.com/docs/docs-check.md) asks about the topic when that code changes. Write each important choice as a `decision` block beside its diagram, with the reason, what else was looked at and what it costs. Only write reasons that you were given or found, for example in commits or pull requests, and ask for those that are missing.

If they write to you in another language, write the page in it, and put `language: ta` (its code) in the front matter, so that it is not read by an English voice. If they want a file of a repository in more languages, follow "Other languages" in the format.

For a runbook, write `runbook: true` in the front matter and the steps as a numbered list. Each step has one thing to do, its command in a code block, `- Expect: ...`, and `- If not: go to step 5` where that helps. For commands that differ by machine, write a line `On a Mac with Apple Silicon:`, `On a Mac with Intel:`, `On a Mac:`, `On Windows:` or `On Linux:` above each block, and the reader only sees their own. `- Check: ` with a command in backticks says whether a step is done already. `npx -y @cybertechmind/md2magic run file.md` opens it with a button that runs each command. Write values as `<DB_HOST>` or `$HOST`, and never write a real password or key. **Run it** on the page then goes through it step by step. Only write commands that you found in the repository or know to be right.

### A document to send

A proposal, a solution design, a report, or anything else that they will send as Word or PDF, is a document for md2docs, and not a page. Read https://md2docs.cybertechmind.com/llms-full.txt for its format. Its diagrams are `architecture` blocks, which a Md2Magic page does not draw.

Choose the style of the diagrams yourself, from what the document is for, and write it once in the front matter, such as `diagrams: client-clean`:

- A proposal, a solution design, anything for a client: `client-clean`
- AWS or cloud architecture for engineers: `aws-frames`
- A talk, a video, a developer page: `dark-glow`
- A blog post, a workshop, a first idea: `hand-sketch`
- An overview for managers: `colour-bands`
- A paper, a book, print: `mono-line`
- A network, a site or an infrastructure plan: `blueprint`
- Onboarding, a customer journey, a start-up deck: `pastel-flow`
- A process that several teams share: `swim-lanes`
- A social post, a lesson, explaining to anyone: `icon-story`

When two fit, or none does, take `client-clean`. A style that the user names always wins, and one document keeps one style. Say in your answer which one you took and why, in one sentence, so that they can ask for another. Then give them the file, and tell them to open it at https://md2docs.cybertechmind.com/app, where **Export** makes the Word or PDF file.

## 4. Open the page

Save the file as `page.md`. If you can run commands on the user's own computer, open the page there:

```bash
printf '<!doctype html><meta charset="utf-8"><title>Md2Magic</title><meta http-equiv="refresh" content="0;url=https://md2magic.cybertechmind.com/view#md=%s">' "$(gzip -9c < page.md | base64 | tr '+/' '-_' | tr -d '=\r\n')" > page.html
case "$(uname)" in Darwin) open page.html ;; Linux) xdg-open page.html ;; *) start page.html ;; esac
```

The whole page is inside the address, after the `#`. Browsers send that part to no server, so nothing is uploaded or stored, and it does not end. Never write this address in the chat: it is thousands of characters long. `page.html` opens the page again, and can be sent to someone as a file.

**A short link** is for a page that the user wants to send to others, or when you cannot open a browser on their computer, as in a chat on the web, a cloud session or over SSH:

```bash
curl -sS https://md2magic.cybertechmind.com/api/pages -H "content-type: text/markdown" --data-binary @page.md
```

The answer is JSON: `url` is the link, `expires` the day it ends, and `remove` an address that deletes the page at once with `curl -X DELETE`. This page is stored for 30 days, and everyone who has the link can read it. Before you send anything that is private, such as code, names or numbers from the user's work, say so and ask. Never send passwords or keys. The user can also press **Get a short link** on the open page.

- With the MCP server `https://md2magic.cybertechmind.com/api/mcp`, call `make_page` instead.
- If you can do neither, give the user the file, and tell them to paste it at https://md2magic.cybertechmind.com/view. There it stays on their computer.
- If the file is in a GitHub repository, no page is needed. Push it, and link to `https://md2magic.cybertechmind.com/file?repo=OWNER/NAME&file=PATH`.

## 5. Answer

Say that the page is open in the browser, or give the short link. Add one or two sentences with the main idea, and say that **Take a tour** reads the page aloud. Do not repeat the page in the chat. When the user asks for a change, change the file and open it again. If there is a short link, make a new one and offer to delete the old page.
