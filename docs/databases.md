# Databases with md2db

A database is hard to understand from its tables alone. md2db shows why each table is there, how tables are connected in plain words, what changed in each commit, and which columns are private.

[Open md2db](https://db.md2magic.cybertechmind.com/) or [see an example](https://db.md2magic.cybertechmind.com/?example)

## In a file

A code block marked `dbml` is a database. It stands beside your text, diagrams and slides:

````md
## Orders

An order never changes after it is paid.

```dbml
Table users {
  id bigint [pk]
  email varchar(255) [not null, unique, note: 'They sign in with it.', classification: 'personal']
  Note: 'Who can buy without typing their address again.'
}

Table orders {
  id bigint [pk]
  user_id bigint [ref: > users.id, note: 'Empty when they bought without an account.']
  total_cents int [not null, note: 'Saved, so that an invoice never changes.']
  Note: 'One purchase. After it is paid, only its status changes.'
}
```
````

A file that ends in `.dbml` holds only a database. Both kinds are in the list of your repository.

## Read it

The page shows the diagram. Choose a table there to see why it exists. **Tables and changes** opens everything: a page for each table, private columns, and every commit as a version, with what a change can break.

This also works for private repositories. Md2Magic reads the file with your login, and md2db only gets its text.

A tour does not explain databases yet, and in VS Code they are drawn from version 0.3 on.

## Say why

The `Note` of a table is the most useful line in the file. Write what would not work without the table. "Keeps the price at the time of the order" is good. "Stores order items" only repeats the name.

Tables without a note are marked. **Ask your AI** in md2db copies a task that finds the reasons in your code and its history.

The whole language, marks for private data, and how to keep the file up to date after migrations are in the [documentation of md2db](https://db.md2magic.cybertechmind.com/docs).
