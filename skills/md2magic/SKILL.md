---
name: md2magic
description: Explains anything as a web page instead of a long chat answer, with text, diagrams that play step by step, slides and a spoken tour, and gives the user a link. Use when someone wants to learn or understand a topic, a codebase, a pull request or an incident ("teach me", "explain", "how does ... work", "I don't get it"), or asks for documentation, an architecture diagram, a design document or a talk.
---

# Md2Magic

A long answer in a chat is hard to follow. Write one Markdown file instead. Md2Magic shows it as a page with topics, diagrams and slides, and reads it aloud. The user gets a link, and a short answer.

## 1. Know what they want to learn

If it is clear, start. If not, ask one question: what they know already, or what they need it for. For a codebase, read the code first. Only write what you know or have found, and say what you are not sure about.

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
7. `## Check yourself`: three to five questions, each with its answer below it.

Leave out what the subject does not need. Use plain words, short sentences, and one example that runs through the whole page. Explain a term when it first appears.

For documentation or a design, use the topics of the subject itself.

## 4. Make the link

The page can be read by everyone who has the link, and is deleted after 30 days. Before you send anything that is private, such as code, names or numbers from the user's work, say so and ask. Never send passwords or keys.

Save the file, then:

```bash
curl -sS https://md2magic.cybertechmind.com/api/pages -H "content-type: text/markdown" --data-binary @page.md
```

The answer is JSON: `url` is the link, `expires` the day it ends, and `remove` an address that deletes the page at once with `curl -X DELETE`.

- With the MCP server `https://md2magic.cybertechmind.com/api/mcp`, call `make_page` instead.
- If you cannot reach the web, give the user the file, and tell them to paste it at https://md2magic.cybertechmind.com/view. There it stays on their computer.
- If the file is in a GitHub repository, no page is needed. Push it, and link to `https://md2magic.cybertechmind.com/file?repo=OWNER/NAME&file=PATH`.

## 5. Answer

Give the link, one or two sentences with the main idea, and say that **Take a tour** reads the page aloud. Do not repeat the page in the chat. When the user asks for a change, change the file, make a new link, and offer to delete the old page.
