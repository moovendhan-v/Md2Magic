<img src="public/logo.svg" width="56" alt="">

# md2db

**Know why every table is there.** md2db shows your database as pages and a diagram: the reason for each table, how tables are connected in plain words, what changed in each commit and what it can break, and which columns are private.

It reads one text file in your repository: DBML, SQL, or Markdown with a `dbml` block. The versions are your commits. There is no account and no server that keeps anything.

## Try it

- Open the example: `/?example`
- Paste the address of a public repository on the start page
- Write the file from your database after each migration, and keep the reasons people wrote:

```bash
DATABASE_URL=postgres://… npx md2db sync docs/database.dbml
```

- Give it to your AI as an MCP server that runs on your computer:

```bash
claude mcp add md2db -- npx -y md2db mcp
```

The command is not on npm yet. Until then, run it from this repository: `npm ci && npm run build:cli && node packages/md2db/dist/index.js`.

All of it is explained in [the documentation](docs/guide.md), which is also at `/docs` on the website.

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
| `examples` | The example of the website |

## Put it online

It is a Cloudflare Worker with files only, which costs nothing. In the Cloudflare dashboard, connect the repository with the build command `npm run build` and the deploy command `npx wrangler deploy`.

## Licence

MIT. DBML and SQL are read with the parsers of [DBML](https://github.com/holistics/dbml) (Apache-2.0), see [NOTICE](NOTICE). md2db is an independent project and not connected with Holistics, dbdiagram.io or dbdocs.io.
