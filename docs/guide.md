# md2db

md2db shows a database so that people understand it: why each table is there, how the tables are connected, what changed, and what is private. All of it comes from one text file in your repository. There is no account and no server that keeps anything.

## Start

You need one file that describes your database. Any of these works:

- **DBML**, a small language for databases: `docs/database.dbml`
- **SQL** with `CREATE TABLE`, such as a dump of your structure
- **Markdown** with a `dbml` block in it

Then open it in one of these ways:

1. Paste the address of the file, or of the repository, on the [start page](/). The repository has to be public.
2. Open a file from your computer. It is read in your browser and sent nowhere.
3. For a private repository, open it in [Md2Magic](https://md2magic.cybertechmind.com) after you sign in with GitHub.

Have no file yet? Let `md2db sync` write it from your database. See [Keep it up to date](#keep-it-up-to-date).

## Say why

A table with its columns tells what is in it. It does not tell why you have it. Write that into the note:

```
Table order_items {
  id bigint [pk]
  order_id bigint [not null, ref: > orders.id]
  price_cents int [not null, note: 'A copy. Prices change later, and an old order must not.']

  Note: 'What was bought in an order, with the price of that day.'
}
```

A good note says what would not work without the table. “Keeps the price at the time of the order” is good. “Stores order items” only repeats the name.

Tables without a note have a question mark. The button **Ask your AI** copies a task for the AI that works in your code. It looks for the reason in your migrations, your code and your Git history, and it is told not to make one up.

## Take a tour

**Take a tour** goes through the diagram, table by table, and says why each one is there. It is a quick way to show a database to somebody who is new.

- It reads aloud with a voice of your device, so nothing is downloaded or sent anywhere. Without such a voice, it leaves enough time to read.
- `Space` pauses it, and the arrow keys go to the table before or after. Choosing a table goes there.
- The link of the page has the tour in it. Send it to someone, and they only press **Play**.

The words are your notes. Tables without a note are left out.

## Write DBML

```
Project shop {
  database_type: 'PostgreSQL'
  Note: 'What this database is for. Markdown works here.'
}

Table users [headercolor: #2563EB, owner: 'Accounts team'] {
  id bigint [pk, increment]
  email varchar(255) [not null, unique]
  role user_role [not null, default: 'customer']
  created_at timestamptz [default: `now()`]

  indexes {
    (email, created_at) [name: 'by_email', note: 'For the search of the support team.']
  }
}

Enum user_role {
  customer
  admin [note: 'Can see every order']
}

Ref: orders.user_id > users.id [delete: cascade]

TableGroup People [color: #2563EB, note: 'Who can sign in'] {
  users
}
```

| Write | It means |
| --- | --- |
| `a.x > b.id` | Many `a` belong to one `b` |
| `a.x < b.id` | One `a` has many `b` |
| `a.x - b.id` | One to one |
| `a.x <> b.id` | Many to many |
| `owner: 'Accounts team'` | Your own label. Any name works |

All of the language is described in the [documentation of DBML](https://dbml.dbdiagram.io/docs).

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

## Keep it up to date

`md2db sync` reads the structure of the database after a migration and writes the file. It works with every ORM, because it looks at the database and not at your code.

```bash
DATABASE_URL=postgres://… npx https://md2db.cybertechmind.com/md2db.tgz sync docs/database.dbml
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
      - run: npx https://md2db.cybertechmind.com/md2db.tgz sync docs/database.dbml
      - run: |
          git config user.name "github-actions[bot]"
          git config user.email "41898282+github-actions[bot]@users.noreply.github.com"
          git add docs/database.dbml
          git diff --cached --quiet || git commit -m "Update the database docs"
          git push
```

This needs no password of your real database. If `main` is protected, let it open a pull request.

## Versions and what can break

Each commit that changed the file is a version. **Changes** shows them with their messages, and compares any two. Before the list, it says what needs care in a database that is in use:

- a table or a column that is gone
- a type that is smaller, such as `varchar(200)` to `varchar(100)`
- a new column that must have a value and has no default
- something that must be unique or must exist now, and did not before
- an event that carries less, or a setting that is needed now

It follows from the two versions. It does not know your code or your rows.

In a terminal, or for a pull request:

```bash
npx https://md2db.cybertechmind.com/md2db.tgz changes main
```

## Events

If parts of your system tell each other something, write down who says it and who listens. This goes into a Markdown file, beside the `dbml` block:

````
```events
order.paid: The money is there. From now on the warehouse may pack it.
  from: checkout
  to: warehouse, email
  tables: orders
  data: order_id, email @personal
```
````

It does not matter whether you use Kafka, RabbitMQ, SQS or Postgres. An event with nobody in `to` shows “Nobody listens”.

## Settings

List the environment variables of your system. It is written like a `.env.example`:

````
```env
# Where emails go out. Without it, none are sent.
SMTP_HOST= # @optional

# Proves that a message is from the payment provider.
PAYMENT_WEBHOOK_SECRET=
```
````

Write only names. A value is never shown, and if a secret seems to have one, md2db warns you.

## For your AI

md2db has an MCP server. It runs on your computer, reads the file in your project, and sends nothing to anybody.

```bash
claude mcp add md2db -- npx -y https://md2db.cybertechmind.com/md2db.tgz mcp
```

For Cursor, Claude Desktop and others:

```json
{ "mcpServers": { "md2db": { "command": "npx", "args": ["-y", "https://md2db.cybertechmind.com/md2db.tgz", "mcp"] } } }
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

With [UTCP](https://utcp.io), an agent finds and calls the same tools itself. This adds them to `.utcp_config.json` in your project, and keeps everything else in it:

```bash
npx -y https://md2db.cybertechmind.com/md2db.tgz utcp init
```

`md2db utcp serve` gives them over HTTP instead, with the manual at `http://127.0.0.1:4012/utcp`. Only programs on your computer can ask there.

## In VS Code

The extension opens the `.dbml` or `.sql` file beside its text, with the same pages as the website. The page follows while you type, and the versions come from your local Git, with what you have not committed yet. Nothing is uploaded.

Open the file and press the button at the top right, or `Ctrl+K Shift+D`. **Edit** goes to the line of what you look at.

Search for `md2db` in the extensions of VS Code, or [get it from the Marketplace](https://marketplace.visualstudio.com/items?itemName=moovendhan-the-cybertechmind.md2db). In a terminal:

```bash
code --install-extension moovendhan-the-cybertechmind.md2db
```

## Commands

| Command | What it does |
| --- | --- |
| `md2db sync [file]` | Writes what the database looks like now |
| `md2db check [file] --min 80` | Fails when the file has a mistake, or when fewer than 80% of the tables have a reason |
| `md2db changes <from> [to]` | What changed between two commits |
| `md2db table <name>` | One table in the terminal |
| `md2db mcp [file]` | The MCP server |
| `md2db utcp init` or `serve` | The tools for UTCP |

## Links

| Address | What it opens |
| --- | --- |
| `/?repo=you/project&file=docs/database.dbml` | A file on GitHub |
| `…&table=orders` | One table |
| `…&view=diagram` | The diagram |
| `…&view=changes&was=<commit>&version=<commit>` | Two versions beside each other |

For a file that is only in your browser, **Copy a link** puts the whole file into the link. It is behind the `#`, which browsers never send to a server.

## What stays where

- Your file stays in your repository. If you stop using md2db, you still have it, and other tools can read DBML too.
- A draft is kept in your browser only.
- md2db asks GitHub for public files without a login. GitHub allows 60 such questions an hour. For more, and for private files, use Md2Magic.
