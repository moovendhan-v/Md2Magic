# md2magic-mcp

One MCP server for [Md2Magic](https://md2magic.cybertechmind.com): documents, slides and architecture diagrams from Markdown, and what the database and the APIs of your project are for.

You add one server and get the tools of all products. Your AI sees only two of them, so its memory stays free:

| Tool | Does |
| --- | --- |
| `find_tool` | Finds the tools that fit what you want, and says what they need |
| `use_tool` | Uses one of them |

## Add it

```bash
claude mcp add md2magic -- npx -y md2magic-mcp
```

Cursor, Claude Desktop and others:

```json
{ "mcpServers": { "md2magic": { "command": "npx", "args": ["-y", "md2magic-mcp"] } } }
```

It needs Node.js 20 or later.

## What it reaches

| Name | From | Runs |
| --- | --- | --- |
| `slides.…` | [md2slides-mcp](https://www.npmjs.com/package/md2slides-mcp) | On your computer. It writes decks into your project |
| `arch.…` | [md2arch-mcp](https://www.npmjs.com/package/md2arch-mcp) | On your computer, with the diagram that is open in your browser |
| `db.…` | [md2db](https://md2db.cybertechmind.com) | On your computer. It reads the database file of your project |
| `api.…` | [md2api](https://md2api.cybertechmind.com) | On your computer. It reads the OpenAPI file of your project. `api.integration_plan` says what to update and to add when the API has a new version |
| `video.…` | [md2video](https://md2video.cybertechmind.com) | On your computer. It writes a film as Markdown, checks it, and makes the MP4 with your Chrome or Edge |
| `image.…` | [md2image](https://md2image.cybertechmind.com) | On your computer. It writes a post, a carousel or an infographic as Markdown, checks it, and makes the images with your Chrome or Edge |
| `docs.get_syntax`, `arch.get_syntax`, `md2magic.…` | The website | Over the web, without a key |

`npx md2magic-mcp tools` lists all of them. A product's server starts when one of its tools is used for the first time. Each can still be added alone.

`md2magic.make_page` puts the text you give it on the web, where everyone with the link can read it for 30 days. All other tools keep your files where they are, except that checking over the web sends what is checked.

Your AI tool asks for your permission for `use_tool` as a whole. If you allow it for always, that includes the tools that write. The products have limits of their own: decks are only written inside your project, and md2arch lets you choose whether an AI may only read, propose, or edit.

## UTCP

With [UTCP](https://utcp.io), an agent finds and calls the tools itself:

```bash
npx -y md2magic-mcp utcp init
```

This adds Md2Magic to `.utcp_config.json` in the folder and keeps everything else in it.

## Change it

`src/servers.json` names the servers and their exact versions. After a change there, `npm run tools` asks them for their tools and writes `src/tools.json`.

MIT
