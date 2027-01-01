/** A page for people who look for this one thing. vite.config.ts writes the same words into its file. */
export const NEED: { path: string; title: string; description: string; heading: string; text: string; points: [string, string][]; faq: [string, string][] } = {
  path: "/sql-to-er-diagram",
  title: "SQL to ER diagram online, free · md2db",
  description: "Paste CREATE TABLE statements and get an ER diagram with all relations. Save it as SVG or PNG. Free, without an account, and your SQL stays in your browser.",
  heading: "SQL to ER diagram",
  text: "Paste your CREATE TABLE statements. You get a diagram with every table, its columns, and a line for each foreign key.",
  points: [
    ["Four kinds of SQL", "PostgreSQL, MySQL, SQL Server and Oracle. Which one it is, is found from the text."],
    ["Every foreign key is a line", "With one and many at its ends. The page of a table says the same in words."],
    ["Save the picture", "As SVG or PNG, for a document, a slide or a pull request."],
    ["Your SQL stays with you", "It is read in your browser and sent to no server."],
    ["More than a picture", "Each table has a page with its columns, its relations and the reason for it."],
    ["It can stay up to date", "Keep the file in your repository, and see what each commit changed in the database."],
  ],
  faq: [
    ["How do I get the SQL of a database I have?", "Most databases can write their structure without the rows. For PostgreSQL, it is pg_dump --schema-only. For MySQL, it is mysqldump --no-data."],
    ["Why is there no line between two tables?", "A line comes from a foreign key. If the tables have none, the SQL does not say that they belong together."],
    ["Can I paste DBML too?", "Yes. DBML works in the same field."],
    ["Is it free?", "Yes. md2db is open source under the MIT licence, and you need no account."],
  ],
};
