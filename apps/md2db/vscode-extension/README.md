# md2db for VS Code

Opens the file of a database as docs, beside the text you write: why every table is there, how they are connected, and what changed.

![The diagram of a database beside its text](https://raw.githubusercontent.com/moovendhan-v/Md2Magic/main/apps/md2db/.github/media/vscode.png)

Open a `.dbml` or `.sql` file and press the button at the top right, or `Ctrl+K Shift+D` (`Cmd+K Shift+D` on a Mac). **md2db: Find the Databases in This Folder** looks for the file for you.

- **Write beside it.** The page and the diagram follow while you type. A mistake is shown with its line, and a click takes you there.
- **Know why.** Each table says why it is there and what points to it. Tables without a reason are listed, and **Write it** goes to their line.
- **See what changed.** Every commit is a version, and so is what you have not committed yet.
- **What is private.** Personal data and secrets are marked, and listed in one place.
- **Ask it with AI.** **md2db: Let Your AI Assistant Ask the Database Docs** connects Copilot, Claude Code or Cursor through MCP.

It reads [DBML](https://dbml.dbdiagram.io/docs), `CREATE TABLE` in SQL, and `dbml` blocks in Markdown. `.dbml` files get colours too.

Everything is drawn on your computer, and your file is not sent anywhere. To share the docs with a link, use [md2db.cybertechmind.com](https://md2db.cybertechmind.com).
