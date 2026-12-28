<img src="public/logo.svg" width="56" alt="">

# md2api

**API docs from the file you have.** Open an OpenAPI or Swagger file and get a page for each endpoint, code in nine languages, a way to try it, and what changed in every commit, with a warning when a change can break programs.

It reads Swagger 2.0 and OpenAPI 3.0, 3.1 and 3.2, in YAML or JSON, in one file or in many. The versions are your commits. There is no account and no server that keeps anything.

![The page of one endpoint: its login, parameters and fields on the left, and code and an example answer on the right](.github/media/endpoint.webp)

## What it does

- **Every kind of parameter**: path, query, header and cookie in every style, “one of” with its choices, forms, files, event streams, webhooks and callbacks
- **Try it** from the browser. Your key stays in the tab and only goes to the server you typed it for. The answer is compared with the file
- **Changes**: compare two commits, and see first what can break
- **A mock server** that answers from the examples and refuses what does not fit
- **For AI**: copy any page as Markdown, or let your assistant ask the file through MCP

![A list of versions. One is open, and shows first which changes can break programs that use the API](.github/media/changes.webp)

## Try it

- [**Open the example**](https://md2api.cybertechmind.com/?example)
- Paste the address of a file or of a public repository on the [start page](https://md2api.cybertechmind.com)
- In a terminal:

```bash
npx md2api check                  # Is the file right?
npx md2api changes main --fail    # Does it break programs?
npx md2api mock                   # A server from the examples
npx md2api plan                   # What to update and to add in an app that uses it, as a task for your AI
npx md2api utcp init              # The tools for UTCP
claude mcp add md2api -- npx -y https://md2api.cybertechmind.com/md2api.tgz mcp
```

The command is not on npm yet, so write `npx https://md2api.cybertechmind.com/md2api.tgz` in place of `npx md2api`.

All of it is explained in [the documentation](docs/guide.md), which is also [on the website](https://md2api.cybertechmind.com/docs).

## In VS Code

[Get the extension](https://marketplace.visualstudio.com/items?itemName=moovendhan-the-cybertechmind.md2api).

![The file and its page beside each other in VS Code](.github/media/vscode.png)

The [extension](vscode-extension) shows the same pages beside the text, and follows while you type. [How to get it](docs/guide.md#in-vs-code).

## Work on it

```bash
npm ci
npm run dev
npm test
```

| Folder | What is in it |
| --- | --- |
| `src` | The website. Files only, no code on a server |
| `src/lib` | Reading, comparing and explaining an API. The website and the command use the same |
| `cli` | The command `md2api`, which is published from `packages/md2api` |
| `src/hosted` | The same page inside of a program, such as VS Code |
| `vscode-extension` | The extension for VS Code |
| `examples` | The example of the website. The API in it is invented |

## Put it online

It is a Cloudflare Worker with files only, which costs nothing. In the Cloudflare dashboard, connect the repository with the build command `npm run build` and the deploy command `npx wrangler deploy`.

## Part of Md2Magic

[Md2Magic](https://md2magic.cybertechmind.com) shows documents, slides, diagrams, databases and APIs of one Markdown file on one page, and reads it aloud. Its apps also work alone: [md2docs](https://github.com/moovendhan-v/md2Docs), [md2slides](https://github.com/moovendhan-v/md2-slides), [md2arch](https://github.com/moovendhan-v/md2arcch), [md2db](https://github.com/moovendhan-v/md2db).

## Licence

MIT. md2api is an independent project and not connected with the OpenAPI Initiative or SmartBear.

[How to contribute](CONTRIBUTING.md) and [how to report a security problem](SECURITY.md).
