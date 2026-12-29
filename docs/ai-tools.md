# AI tools

## Learn something from a page

A long answer in a chat is hard to follow. With this skill, your assistant writes a page instead: text, a diagram that plays step by step, slides, and a tour that is read to you. It opens in your browser, or you get its link. [See an example](https://md2magic.cybertechmind.com/view?example=https).

**Claude Code.** Add the skill once, then ask for anything: "teach me how HTTPS works", "explain this repository to me".

```bash
mkdir -p ~/.claude/skills/md2magic && curl -sS https://md2magic.cybertechmind.com/skill.md -o ~/.claude/skills/md2magic/SKILL.md
```

For something to send, ask for a proposal or a solution design. Your assistant writes it for [md2docs](documents.md), picks the diagram style that fits, and says which one it took.

Other tools that load skills take the same file, in their own folder.

**Cursor, Claude Desktop and others that start MCP servers with a command.** Add this to their MCP settings. It needs Node.js, and `npx` fetches [mcp-remote](https://www.npmjs.com/package/mcp-remote), which passes the requests on to Md2Magic.

```json
{ "mcpServers": { "md2magic": { "command": "npx", "args": ["-y", "mcp-remote", "https://md2magic.cybertechmind.com/api/mcp"] } } }
```

**Claude, ChatGPT and others with connectors.** Add a custom connector (MCP server) with this address. It needs no login.

```text
https://md2magic.cybertechmind.com/api/mcp
```

**Any other chat.** Paste this. If the assistant cannot make the page itself, paste the file it writes into [View a file](https://md2magic.cybertechmind.com/view).

```text
Read https://md2magic.cybertechmind.com/skill.md and follow it.
I want to understand: ...
```

In Claude Code, the page opens on your computer. All of it is inside its address, so nothing is stored and it does not end. The `page.html` that opened it can be sent to someone as a file. If you added the skill before December 27, 2026, run the command again to get this.

To send a page as a link, press **Get a short link** on it, or ask your assistant for one. Everyone who has that link can read the page, and it is deleted after 30 days. Connectors and MCP servers always make such a link. To keep a page, press **Save the file** and commit it to a repository.

## Everything an assistant can read

An assistant only has to write a Markdown file. These addresses tell it how. They need no account and no key.

| Address | What it holds |
| --- | --- |
| [md2magic: llms.txt](https://md2magic.cybertechmind.com/llms.txt) | Where everything is |
| [md2magic: llms-full.txt](https://md2magic.cybertechmind.com/llms-full.txt) | The file format, with a complete example. Start here |
| [md2magic: llms-docs.txt](https://md2magic.cybertechmind.com/llms-docs.txt) | This whole documentation in one file |
| [md2docs: llms-full.txt](https://md2docs.cybertechmind.com/llms-full.txt) | Documents |
| [md2slides: llms-full.txt](https://md2slides.cybertechmind.com/llms-full.txt) | Slides |
| [md2arch: llms-full.txt](https://md2arch.cybertechmind.com/llms-full.txt) | Diagrams |
| [md2arch: icons.txt](https://md2arch.cybertechmind.com/icons.txt) | Names of icons for diagrams |

Every page here is also plain Markdown: add `.md` to its address, or press **Copy page**.

## One connection for all tools

The connector and the MCP server above also reach the tools of md2docs, md2slides and md2arch that work over the web: their syntax, ready-made slides, names of icons, and checking slides. You do not have to add each product.

An assistant reads the list of all its tools again and again, and a long list fills its memory. So it only sees two more, however many there are:

| Tool | Does |
| --- | --- |
| `find_tool` | Finds the tools that fit, and says what they need |
| `use_tool` | Uses one of them |

Tools that work with files on your computer, or with the diagram that is open in your browser, are in the servers under "MCP" below. Those run on your computer.

## In a chat

ChatGPT, Claude, Gemini and others: paste this, and add your own request.

```text
Read https://md2magic.cybertechmind.com/llms-full.txt first.
Then write one Md2Magic file about: ...
Give me only the file.
```

If the assistant cannot open web pages, open the address yourself and paste its text.

**Copy for AI** beside a file on the canvas copies such a request for that file.

## In a repository

No tool looks these addresses up by itself. Tell it once, in `AGENTS.md` (Codex, Cursor and others) or `CLAUDE.md` (Claude Code):

```md
Documentation is written as Md2Magic files: one Markdown file holds the text, the architecture diagrams and the slides of a subject.
Read https://md2magic.cybertechmind.com/llms-full.txt before you write or change one.
```

## MCP

These MCP servers run on your computer. The one that makes pages is at the top of this page.

**Slides.** Finds templates, checks decks, and writes them into your project.

```bash
claude mcp add md2slides -- npx -y @cybertechmind/md2magic-slides
```

**Diagrams.** Reads and changes the diagram that is open in your browser. Open md2arch on the same computer and turn on **Agents**. There you choose whether an agent may only read, propose changes for you to accept, or edit at once. It can never commit.

```bash
claude mcp add md2arch -- npx -y @cybertechmind/md2magic-arch
```

Codex takes the same with `codex mcp add md2arch -- npx -y @cybertechmind/md2magic-arch`. Other clients, such as Cursor and Claude Desktop, take this:

```json
{
  "mcpServers": {
    "md2slides": { "command": "npx", "args": ["-y", "@cybertechmind/md2magic-slides"] },
    "md2arch": { "command": "npx", "args": ["-y", "@cybertechmind/md2magic-arch"] }
  }
}
```

Documents need no server. The assistant writes the file.

**Databases.** Says why each table is there, how to join two of them, and what is private. [About md2db](databases.md)

```bash
claude mcp add md2db -- npx -y @cybertechmind/md2magic-db mcp
```

**APIs.** Says all about an endpoint, and what to update and to add in your app when the API has a new version. [About md2api](apis.md)

```bash
claude mcp add md2api -- npx -y @cybertechmind/md2magic-api mcp
```

**Videos.** Writes a film as a Markdown file, checks it, and makes the MP4 on your computer. [About md2video](https://md2video.cybertechmind.com)

```bash
claude mcp add md2video -- npx -y @cybertechmind/md2magic-video@latest mcp
```

**Images.** Writes posts, carousels, thumbnails and infographics as one Markdown file, also from a blog post, checks them, and makes the pictures on your computer. [About md2image](https://md2image.cybertechmind.com)

```bash
claude mcp add md2image -- npx -y @cybertechmind/md2magic-image@latest mcp
```

**All of them in one.** Your assistant only sees `find_tool` and `use_tool`, and a server starts when it is needed:

```bash
claude mcp add md2magic-all -- npx -y @cybertechmind/md2magic
```

## UTCP

With [UTCP](https://utcp.io), an agent calls the tools directly over HTTP. The manual is at <https://md2magic.cybertechmind.com/utcp.json>.

| Tool | Does |
| --- | --- |
| `get_file_format` | How to write a file |
| `make_page` | Makes a page from a file, and returns its link |
| `get_document_syntax`, `get_slides_syntax`, `get_diagram_syntax` | The language of each part |
| `list_diagram_icons` | Names of icons |
| `search_slides`, `get_slides_example` | Finds ready-made slides, and gets their Markdown |
| `validate_slides` | Checks slides, and names problems with their line |

The tools that run on your computer, those of md2db, md2api, md2video and md2image among them, come with one command. It adds them to `.utcp_config.json` in your project, and keeps everything else in it:

```bash
npx -y @cybertechmind/md2magic utcp init
```

To check slides without any client:

```bash
curl -s https://md2slides.cybertechmind.com/api/tools/validate \
  -H "content-type: application/json" \
  -d '{"markdown":"# Hello\n\n---\n\n# Bye"}'
```

The deck is sent to the website to be checked, and is not stored.
