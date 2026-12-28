<img src="public/logo.svg" width="56" alt="">

# md2db

**Know why every table is there.** md2db shows your database as pages and a diagram: the reason for each table, how tables are connected in plain words, what changed in each commit and what it can break, and which columns are private.

It reads one text file in your repository: DBML, SQL, or Markdown with a `dbml` block. The versions are your commits. There is no account and no server that keeps anything.

[![The first page of a database: what it is for, its groups, and how many tables say why they are there](.github/media/tables.webp)](https://md2db.cybertechmind.com/?example)

![The same database as a diagram, with one and many on each line](.github/media/diagram.webp)

## Try it

- [**Open the example**](https://md2db.cybertechmind.com/?example)
- Paste the address of a public repository on the [start page](https://md2db.cybertechmind.com)
- Write the file from your database after each migration, and keep the reasons people wrote:

```bash
DATABASE_URL=postgres://… npx md2db sync docs/database.dbml
```

- Give it to your AI as an MCP server that runs on your computer:

```bash
npx md2db utcp init
claude mcp add md2db -- npx -y https://md2db.cybertechmind.com/md2db.tgz mcp
```

The command is not on npm yet, so write `npx https://md2db.cybertechmind.com/md2db.tgz` in place of `npx md2db`.

All of it is explained in [the documentation](docs/guide.md), which is also [on the website](https://md2db.cybertechmind.com/docs).

## In VS Code

[Get the extension](https://marketplace.visualstudio.com/items?itemName=moovendhan-the-cybertechmind.md2db).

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
| `src/lib` | Reading, comparing and explaining a database. The website and the command use the same |
| `cli` | The command `md2db`, which is published from `packages/md2db` |
| `src/hosted` | The same page inside of a program, such as VS Code |
| `vscode-extension` | The extension for VS Code |
| `examples` | The example of the website |

## Put it online

It is a Cloudflare Worker with files only, which costs nothing. In the Cloudflare dashboard, connect the repository with the build command `npm run build` and the deploy command `npx wrangler deploy`.

## Part of Md2Magic

[Md2Magic](https://md2magic.cybertechmind.com) shows documents, slides, diagrams and databases of one Markdown file on one page, and reads it aloud. Its apps also work alone: [md2docs](https://github.com/moovendhan-v/md2Docs), [md2slides](https://github.com/moovendhan-v/md2-slides), [md2arch](https://github.com/moovendhan-v/md2arcch), [md2api](https://github.com/moovendhan-v/md2api).

## Licence

MIT. DBML and SQL are read with the parsers of [DBML](https://github.com/holistics/dbml) (Apache-2.0), see [NOTICE](NOTICE). md2db is an independent project and not connected with Holistics, dbdiagram.io or dbdocs.io.

[How to contribute](CONTRIBUTING.md) and [how to report a security problem](SECURITY.md).
