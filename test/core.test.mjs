import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { diff, isSame, since } from "../src/lib/diff.ts";
import { readDbml } from "../src/lib/dbml.ts";
import { askAi, coverage, facts, joins, many, one, sentence } from "../src/lib/explain.ts";
import { firstSentence } from "../src/lib/schema.ts";
import { fromMarkdown, kindOfText, read } from "../src/lib/source.ts";
import { toSql } from "../src/lib/sql.ts";

const shop = readFileSync(new URL("../examples/shop.dbml", import.meta.url), "utf8");
const get = (s) => { const r = readDbml(s); assert.deepEqual(r.problems, undefined); return r.schema; };
const table = (s, id) => s.tables.find((t) => t.id === id);

test("the example is read as it is written", () => {
  const s = get(shop);
  assert.equal(s.tables.length, 14);
  assert.equal(s.name, "Online shop");
  assert.equal(table(s, "users").group, "People");
  assert.equal(table(s, "users").meta.owner, "Accounts team");
  assert.equal(table(s, "users").columns.find((c) => c.name === "role").enum, "user_role");
  assert.deepEqual(table(s, "cart_items").columns.filter((c) => c.pk).map((c) => c.name), ["cart_id", "variant_id"]);
  assert.equal(table(s, "countries").records.rows.length, 4);
  assert.equal(table(s, "carts").columns[0].default, "gen_random_uuid()");
  assert.equal(table(s, "orders").columns.find((c) => c.name === "status").default, "'open'");
});

test("the key is always on the from side", () => {
  const s = get("Table a { id int [pk] }\nTable b { id int [pk]\n a_id int [ref: > a.id] }\nTable c { id int [pk]\n a_id int }\nRef: a.id < c.a_id\nTable d { id int [pk]\n a_id int [ref: - a.id] }");
  assert.deepEqual(s.refs.map((r) => [r.from.table, r.to.table, r.from.many]), [["b", "a", true], ["d", "a", false], ["c", "a", true]].sort((x, y) => s.refs.findIndex((r) => r.from.table === x[0]) - s.refs.findIndex((r) => r.from.table === y[0])));
});

test("mistakes have a line", () => {
  const r = readDbml("Table a {\n id int [pk]\n}\nTable b {\n a_id int [ref: > a.nope]\n}");
  assert.equal(r.schema, undefined);
  assert.equal(r.problems[0].line, 5);
  assert.match(r.problems[0].message, /nope/);
});

test("relations are said in words", () => {
  const s = get(shop);
  const ref = (from, to) => s.refs.find((r) => r.from.table === from && r.to.table === to);
  assert.equal(sentence(s, ref("payments", "orders"), "out"), "Each payment belongs to one order.");
  assert.equal(sentence(s, ref("payments", "orders"), "in"), "An order can have many payments.");
  assert.equal(sentence(s, ref("orders", "users"), "out"), "Each order can belong to a user, or to none. If the user is deleted, the orders stay without it.");
  assert.equal(sentence(s, ref("order_items", "orders"), "in"), "An order can have many order items. If the order is deleted, its order items are deleted too.");
  assert.equal(sentence(s, ref("categories", "categories"), "out"), "A category can belong to another category.");
  assert.equal(sentence(s, ref("cart_items", "product_variants"), "out"), "Each cart item belongs to one product variant.");
  assert.equal(sentence(s, ref("cart_items", "product_variants"), "in"), "A product variant can have many cart items.");
  assert.deepEqual(joins(s, table(s, "product_tags")), ["products", "tags"]);
  assert.equal(joins(s, table(s, "cart_items")), undefined);
  assert.match(facts(s, table(s, "product_tags"))[0], /joins products and tags/);
  for (const [t, o, m] of [["categories", "category", "categories"], ["addresses", "address", "addresses"], ["order_status", "order status", "order statuses"], ["user", "user", "users"], ["boxes", "box", "boxes"], ["OrderLines", "order line", "order lines"], ["houses", "house", "houses"], ["news", "news", "news"]]) assert.deepEqual([one(t), many(t)], [o, m]);
});

test("what nobody has explained is counted, and what is clear is not", () => {
  const s = get(shop);
  const c = coverage(s);
  assert.deepEqual([c.tables, c.explained, c.missing.map((t) => t.id)], [14, 12, ["tags", "product_tags"]]);
  assert.ok(c.columnsExplained > 40 && c.columnsExplained < c.columns);
  const ask = askAi(s, c.missing, "db/shop.dbml");
  assert.match(ask, /- tags \(columns without a note: label\)\n- product_tags\n/);
});

test("two versions are compared", () => {
  const was = get("Table a { id int [pk]\n name varchar [note:'x'] }\nTable gone { id int }\nEnum e { a }");
  const is = get("Table a { id bigint [pk]\n name varchar [not null, note:'y']\n b_id int [ref: > b.id]\n indexes { name [unique] } }\nTable b { id int [pk] }\nEnum e { a\n b }");
  const d = diff(was, is);
  assert.deepEqual(d.count, { added: 1, removed: 1, changed: 1 });
  const a = d.tables.find((t) => t.id === "a").changes;
  assert.deepEqual(a.map((c) => [c.kind, c.what, c.name]), [["added", "column", "b_id"], ["changed", "column", "id"], ["changed", "column", "name"], ["added", "relation", "b_id → b.id"], ["added", "index", "(name)"]]);
  assert.deepEqual(a[1].details, [{ label: "type", was: "int", is: "bigint" }]);
  assert.deepEqual(d.other[0].details, [{ label: "values", was: "a", is: "a, b" }]);
  assert.ok(isSame(diff(is, is)));
  assert.ok(isSame(diff(get(shop), get(shop))));
});

test("the history says since when something is there", () => {
  const v = ["Table a { id int }", "Table a { id int\n x int }", "Table b { id int }", "Table a { id int\n x int\n y int }\nTable b { id int }"].map((s, version) => ({ version, schema: get(s) }));
  const h = since(v, "a");
  assert.equal(h.table, 3);
  assert.deepEqual(h.changed.map((c) => [c.version, c.change.kind]), [[3, "added"], [2, "removed"], [1, "changed"], [0, "added"]]);
  const early = since(v.slice(0, 2), "a");
  assert.deepEqual([early.table, ...early.columns], [0, ["id", 0], ["x", 1]]);
});

test("Markdown keeps its lines, and its text becomes the note", async () => {
  const md = "---\ntitle: x\n---\n# My data\n\nWhat it is for.\n\n```dbml\nTable a { id int }\n```\n\nMore.\n\n```js\nTable no\n```\n\n~~~dbml\nTable b { a_id int [ref: > a.nope] }\n~~~\n";
  assert.equal(fromMarkdown(md).blocks, 2);
  const bad = await read(md, "md");
  assert.equal(bad.problems[0].line, 19);
  const good = await read(md.replace("a.nope", "a.id"), "md");
  assert.equal(good.schema.name, "My data");
  assert.match(good.schema.note, /^What it is for\.\n\nMore\.\n\n```js\nTable no\n```$/);
  assert.equal(good.schema.tables.length, 2);
  assert.match((await read("# nothing", "md")).problems[0].message, /```dbml/);
});

test("SQL is read, with its comments", async () => {
  const pg = "CREATE TABLE users (id serial primary key, email varchar(255) not null unique);\nCREATE TABLE orders (id int primary key, user_id int references users(id) on delete cascade);\nCOMMENT ON TABLE orders IS 'What people bought.';\nCOMMENT ON COLUMN users.email IS 'They sign in with it.';";
  const { schema, problems } = await read(pg, "sql");
  assert.equal(problems, undefined);
  assert.equal(schema.database, "PostgreSQL");
  assert.equal(table(schema, "orders").note, "What people bought.");
  assert.equal(table(schema, "users").columns[1].note, "They sign in with it.");
  assert.deepEqual([schema.refs[0].from.table, schema.refs[0].onDelete], ["orders", "cascade"]);
  const my = await read("CREATE TABLE `users` (`id` int NOT NULL AUTO_INCREMENT, PRIMARY KEY (`id`)) ENGINE=InnoDB;", "sql");
  assert.equal(my.schema.database, "MySQL");
  assert.ok((await read("SELECT 1;", "sql")).problems);
  for (const d of ["postgres", "mysql", "mssql", "oracle"]) assert.match(toSql(shop, d), /CREATE TABLE/);
});

test("pasted text is recognised", () => {
  assert.equal(kindOfText("```dbml\nTable a {}\n```"), "md");
  assert.equal(kindOfText("-- x\nCREATE TABLE a (id int);"), "sql");
  assert.equal(kindOfText("Table users {\n id int\n}"), "dbml");
  assert.equal(kindOfText(shop), "dbml");
});

test("the first sentence of a note", () => {
  assert.equal(firstSentence("# Title\n\n**One** row, see [this](x). Two."), "One row, see this.");
  assert.equal(firstSentence("Version 1.2 is here"), "Version 1.2 is here");
  assert.equal(firstSentence(undefined), "");
});
