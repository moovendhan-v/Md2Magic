import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { diff, isSame, since } from "../src/lib/diff.ts";
import { readDbml } from "../src/lib/dbml.ts";
import { askAi, coverage, facts, joins, many, one, sentence } from "../src/lib/explain.ts";
import { firstSentence } from "../src/lib/schema.ts";
import { fromMarkdown, kindOfText, lineOf, read } from "../src/lib/source.ts";
import { toSql } from "../src/lib/sql.ts";
import { addressOf, urlOf } from "../src/lib/address.ts";
import { pickVoice, readingTime, spoken, stepsOf } from "../src/lib/tour.ts";

const shopFile = readFileSync(new URL("../examples/shop.md", import.meta.url), "utf8");
const shop = fromMarkdown(shopFile).dbml;
const get = (s) => { const r = readDbml(s); assert.deepEqual(r.problems, undefined); return r.schema; };
const table = (s, id) => s.tables.find((t) => t.id === id);

test("the example is read as it is written", () => {
  const s = get(shop);
  assert.equal(s.tables.length, 19);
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
  assert.deepEqual([c.tables, c.explained, c.missing.map((t) => t.id)], [19, 17, ["tags", "product_tags"]]);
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

const { merge, toText, intoMarkdown } = await import("../src/lib/write.ts");
const { readEvents, readSettings } = await import("../src/lib/more.ts");
const { privateOf } = await import("../src/lib/privacy.ts");
const { risks } = await import("../src/lib/risk.ts");

test("DBML that is written is read as the same database", () => {
  const s = get(shop);
  const again = get(toText(s));
  assert.ok(isSame(diff(s, again)), JSON.stringify(diff(s, again), null, 1));
  const odd = get(`Table core.users { id int [pk]\n "full name" "character varying"(20) [note: 'It\\'s a name']\n tags "text[]"\n Note: '''a\n\nb''' }\nTable x { a int\n b int [default: \`now()\`]\n c "double precision"\n indexes { (a, b) [pk]\n (\`lower(c)\`) [unique] } }\nRef: x.a > core.users.id [delete: cascade]`);
  assert.ok(isSame(diff(odd, get(toText(odd)))), toText(odd));
});

test("a new structure keeps what people wrote", () => {
  const file = get("Project p { Note: 'about' }\nTable a [owner: 'x'] { id int [pk]\n mail text [note: 'why', classification: 'personal']\n old int\n Note: 'reason' }\nTable gone { id int }\nTableGroup g { a\n gone }");
  const db = get("Table b { id int [pk] }\nTable a { id bigint [pk]\n mail text [note: 'from a comment']\n fresh int }");
  const m = merge(file, db);
  assert.deepEqual(m.tables.map((t) => t.id), ["a", "b"]);
  const a = m.tables[0];
  assert.equal(a.note, "reason");
  assert.equal(a.meta.owner, "x");
  assert.deepEqual(a.columns.map((c) => [c.name, c.type]), [["id", "bigint"], ["mail", "text"], ["fresh", "int"]]);
  assert.equal(a.columns[1].note, "from a comment");
  assert.equal(a.columns[1].meta.classification, "personal");
  assert.deepEqual(m.groups[0].tables, ["a"]);
  assert.equal(m.note, "about");
  assert.equal(intoMarkdown("# T\n\n```dbml\nTable a { id int }\n```\n\ntext $& \n", "Table b { x int [default: `$1`] }"), "# T\n\n```dbml\nTable b { x int [default: `$1`] }\n```\n\ntext $& \n");
});

test("a tag in a comment says what is private", () => {
  const c = get("Table t { a text [note: 'For login. @personal']\n b text [note: '@pii']\n email text [note: 'Of the shop. @public']\n phone text\n password_changed_at timestamp\n ship_to text }").tables[0].columns;
  assert.equal(c[0].note, "For login.");
  assert.deepEqual(c.map((x) => privateOf(x)?.care), ["personal", "personal", undefined, "personal", undefined, undefined]);
  assert.deepEqual(c.map((x) => !!privateOf(x)?.said), [true, true, false, false, false, false]);
});

test("events and settings are read, and no value is kept", async () => {
  const { schema: s } = await read(shopFile, "md");
  assert.deepEqual(s.events[0].to, ["warehouse", "email", "bookkeeping"]);
  assert.deepEqual(s.events[0].data[1], { name: "email", tag: "personal" });
  assert.deepEqual(s.settings.map((x) => [x.name, x.secret, x.optional]), [["DATABASE_URL", true, false], ["PAYMENT_WEBHOOK_SECRET", true, false], ["SMTP_HOST", false, true], ["CART_DAYS", false, true]]);
  const v = readSettings("API_KEY=not-a-real-one-0\nOTHER_KEY=<yours>\nPORT=3000 # Where it listens");
  assert.deepEqual(v.map((x) => x.hasValue), [true, false, false]);
  assert.equal(v[2].note, "Where it listens");
  assert.ok(!JSON.stringify(v).includes("not-a-real"));
  assert.equal(readEvents("a.b: x\n  who: me").problems[0].line, 2);
  const bad = await read("# T\n\n```dbml\nTable a { id int }\n```\n\n```events\nx\n  nope: 1\n```", "md");
  assert.equal(bad.problems[0].line, 9);
});

test("a change says what it can break", () => {
  const was = get("Enum e { a\n b }\nTable t { id int [pk]\n name varchar(20)\n gone int\n n int }\nTable u { id int [pk] }");
  const is = get("Enum e { a }\nTable t { id bigint [pk]\n name varchar(10) [not null]\n n text\n must int [not null]\n fine int [not null, default: 1] }");
  const r = risks(was, is).map((x) => x.what);
  assert.deepEqual(r, ["name: varchar(20) becomes varchar(10)", "name must have a value now", "gone is gone", "n: int becomes text", "must is new and must have a value", "Table u is gone", "e has no b any more"]);
  assert.deepEqual(risks(was, was), []);
});

test("finds the line where a table is written", () => {
  assert.equal(lineOf('x\n  CREATE TABLE IF NOT EXISTS public."orders" (', "public.orders"), 2);
  assert.equal(lineOf("Table user_roles {\n}\nTable auth.user {", "auth.user"), 3);
  assert.equal(lineOf("Table user_roles {", "user"), undefined);
});

test("a tour says why each table is there, group by group", () => {
  const s = get(shop);
  const steps = stepsOf(s, "shop");
  assert.equal(steps[0].title, "Online shop");
  assert.match(steps[0].text, /^The database of a small online shop\..* It has 19 tables, and 17 of them say why they are there\.$/);
  assert.equal(steps.length, 18);
  assert.deepEqual(steps.slice(1, 4).map((x) => x.table), ["users", "addresses", "countries"]);
  assert.ok(steps.every((x) => x.text && !/[*`]/.test(x.text)));
  assert.ok(!steps.some((x) => x.table === "tags"));
  // Without a reason anywhere, the structure is told.
  const bare = stepsOf(get("Table users { id int [pk] }\nTable orders { id int [pk]\n user_id int [ref: > users.id] }"), "my.dbml");
  assert.deepEqual(bare.map((x) => x.title), ["my.dbml", "users", "orders"]);
  assert.equal(bare[0].text, "It has 2 tables.");
  assert.match(bare[1].text, /One other table needs it: orders\./);
  assert.equal(spoken({ title: "core.order_items", text: "Has a price_cents. It stays." }), "core order items. Has a price cents. It stays.");
  assert.ok(readingTime("one two") >= 2500);
});

test("a tour has a link, and only in the diagram", () => {
  const a = addressOf("?example&view=diagram&table=users&tour", "");
  assert.equal(a.tour, true);
  assert.equal(urlOf(a), "/?example&view=diagram&table=users&tour");
  assert.equal(urlOf({ ...a, view: "wiki" }), "/?example&table=users");
  assert.equal(addressOf("?example&tour", "").tour, false);
});

test("only voices of the device read a tour, in the language of the text", () => {
  const v = (name, lang, localService = true, d = false) => ({ name, lang, localService, default: d });
  const all = [v("cloud", "en-US", false, true), v("gb", "en-GB"), v("us", "en_US"), v("ru", "ru-RU")];
  assert.equal(pickVoice(all, "Every order", "de-DE").name, "us");
  assert.equal(pickVoice(all, "Every order", "en-GB").name, "gb");
  assert.equal(pickVoice(all, "Каждый заказ", "ru-RU").name, "ru");
  assert.equal(pickVoice(all.slice(0, 1), "Every order", "en-US"), undefined);
});
