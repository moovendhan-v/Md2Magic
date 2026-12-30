# md2db

Know why every table is there. This command keeps the docs of your database up to date after each migration, says what a change can break, and gives your AI an MCP server that explains the database.

The file it writes can be read as pages and a diagram at [md2db.cybertechmind.com](https://md2db.cybertechmind.com).

## Keep it up to date

`md2db sync` reads the structure of the database after a migration and writes the file. It works with every ORM, because it looks at the database and not at your code.

```bash
DATABASE_URL=postgres://… npx @cybertechmind/md2magic-db sync docs/database.dbml
```

- It knows PostgreSQL, MySQL and MariaDB. For any other, export the structure and use `--from schema.sql`.
- It only asks for the structure. It never reads a row of your tables.
- Notes, groups, colours, labels and example rows that people wrote stay. A comment in the database is newer, so it replaces the note in the file.
- Comments that start with `//` in the DBML file are lost. Use notes.
- In a Markdown file it only changes the `dbml` block.
- Leave tables out with `--without migrations,jobs_*`, and take only some schemas with `--only public,core`.

To do it by itself, let a GitHub Action run your migrations on an empty database and commit the file:

```yaml
name: Database docs
on:
  push:
    branches: [main]
    paths: ["migrations/**"]
permissions:
  contents: write
jobs:
  docs:
    runs-on: ubuntu-latest
    services:
      postgres:
        image: postgres:16
        env: { POSTGRES_HOST_AUTH_METHOD: trust }
        ports: ["5432:5432"]
        options: --health-cmd pg_isready --health-interval 5s --health-retries 10
    env:
      DATABASE_URL: postgres://postgres@localhost:5432/postgres
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 22 }
      - run: npm ci
      - run: npm run migrate # Your own command
      - run: npx @cybertechmind/md2magic-db sync docs/database.dbml
      - run: |
          git config user.name "github-actions[bot]"
          git config user.email "41898282+github-actions[bot]@users.noreply.github.com"
          git add docs/database.dbml
          git diff --cached --quiet || git commit -m "Update the database docs"
          git push
```

This needs no password of your real database. If `main` is protected, let it open a pull request.

## Mark private data

Say which columns hold data about people, or secrets. There are two places. Use either.

**In a migration.** A comment in the database is the best place, because it is there each time the file is made again:

```
COMMENT ON COLUMN users.email IS 'They sign in with it. @personal';
COMMENT ON COLUMN users.password_hash IS '@secret';
```

Most ORMs can write it too. In TypeORM it is `@Column({ comment: '… @personal' })`, in Django `db_comment`, in Rails `comment:`, in Laravel `->comment()`, and in Sequelize `comment`. For others, such as Prisma and Drizzle, put the SQL line into the migration.

**In the file.** `md2db sync` keeps it when it writes the file again:

```
email varchar(255) [note: 'They sign in with it.', classification: 'personal']
```

| Tag | It means |
| --- | --- |
| `@personal` or `@pii` | Data about a person |
| `@secret` | A password, a token or a key |
| `@public` | It looks private by its name, but is not |

Columns that nobody marked are guessed from their name, such as `phone`, and shown with a question mark. The list is on the first page, and the MCP server tells it to your AI before it writes logs or exports. md2db shows and tells. It can't stop a program from logging a column.

## For your AI

md2db has an MCP server. It runs on your computer, reads the file in your project, and sends nothing to anybody.

```bash
claude mcp add md2db -- npx -y @cybertechmind/md2magic-db mcp
```

The same tools for UTCP:

```bash
npx @cybertechmind/md2magic-db utcp init
```

For Cursor, Claude Desktop and others:

```json
{ "mcpServers": { "md2db": { "command": "npx", "args": ["-y", "@cybertechmind/md2magic-db", "mcp"] } } }
```

It finds the only `.dbml` file of the project, or the only Markdown file with a `dbml` block. With several, add the file at the end.

| Tool | What it answers |
| --- | --- |
| `database_overview` | What the database is for, and why each table is there |
| `table` | All about one table |
| `search_database` | Which table or column is about something |
| `join_path` | How to get from one table to another |
| `private_data` | What must not be logged or shown |
| `events` | Who tells whom what |
| `settings` | Which settings there are |
| `database_changes` | What changed since a commit, and what it can break |
| `unexplained_tables` | What nobody has explained yet |

All of them only read.

## Commands

| Command | What it does |
| --- | --- |
| `md2db sync [file]` | Writes what the database looks like now |
| `md2db check [file] --min 80` | Fails when the file has a mistake, or when fewer than 80% of the tables have a reason |
| `md2db changes <from> [to]` | What changed between two commits |
| `md2db table <name>` | One table in the terminal |
| `md2db mcp [file]` | The MCP server |

## Licence

MIT. DBML and SQL are read with the parsers of DBML (Apache-2.0), see NOTICE.
