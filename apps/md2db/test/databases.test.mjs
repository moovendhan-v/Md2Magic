import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { readDbml } from "../src/lib/dbml.ts";

/* Real databases, which CI starts. On your computer, set the addresses of empty ones. */
const cli = fileURLToPath(new URL("../packages/md2db/dist/index.js", import.meta.url));
const sync = (url, ...more) => {
  const file = join(mkdtempSync(join(tmpdir(), "md2db-")), "db.dbml");
  const run = () => execFileSync(process.execPath, [cli, "sync", file, "--url", url, ...more], { encoding: "utf8" });
  assert.match(run(), /is written/);
  assert.match(run(), /up to date/);
  const s = readDbml(readFileSync(file, "utf8")).schema;
  return { s, column: (t, c) => s.tables.find((x) => x.id === t).columns.find((x) => x.name === c), table: (t) => s.tables.find((x) => x.id === t) };
};

test("Postgres", { skip: !process.env.TEST_POSTGRES }, async () => {
  const { default: pg } = await import("pg");
  const db = new pg.Client(process.env.TEST_POSTGRES);
  await db.connect();
  await db.query(`drop schema if exists md2db_a cascade; create schema md2db_a; set search_path to md2db_a;
    create type mood as enum ('ok','not ok');
    create table users (id bigint generated always as identity primary key, email varchar(255) not null unique, "Full Name" text, tags text[] default '{}', made timestamptz not null default now(), low text generated always as (lower(email)) stored, gone int);
    alter table users drop column gone;
    comment on table users is 'Orders need an owner. It''s here for that.'; comment on column users.email is 'For signing in. @personal';
    create table orders (id serial primary key, user_id bigint references users(id) on delete cascade, m mood not null default 'ok', state varchar(9) check (state in ('open','paid')), total numeric(10,2) check (total >= 0));
    create table lines (order_id int references orders(id), pos smallint, sku text not null, primary key (order_id, pos), unique (order_id, sku));
    create table profile (user_id bigint primary key references users(id));
    create index on orders (state, lower(state)) where state = 'open';
    create table ev (id int, at date not null) partition by range (at); create table ev1 partition of ev for values from ('2020-01-01') to ('2021-01-01');`);
  await db.end();
  const { s, column, table } = sync(process.env.TEST_POSTGRES, "--only", "md2db_a");
  assert.deepEqual(s.tables.map((t) => t.name), ["ev", "lines", "orders", "profile", "users"]);
  assert.equal(table("md2db_a.users").note, "Orders need an owner. It's here for that.");
  const email = column("md2db_a.users", "email");
  assert.deepEqual([email.type, email.unique, email.notNull, email.note, email.meta.classification], ["varchar(255)", true, true, "For signing in.", "personal"]);
  assert.equal(column("md2db_a.users", "made").default, "now()");
  assert.equal(column("md2db_a.users", "low").note, "Made from other columns: lower(email)");
  assert.equal(column("md2db_a.users", "tags").type, "text[]");
  assert.equal(column("md2db_a.orders", "m").enum, "md2db_a.mood");
  assert.equal(column("md2db_a.orders", "m").default, "'ok'");
  assert.ok(table("md2db_a.orders").checks.includes("state in ('open', 'paid')"), table("md2db_a.orders").checks.join("; "));
  assert.equal(table("md2db_a.orders").indexes[0].note, "Only for rows where state = 'open'.");
  assert.deepEqual(table("md2db_a.lines").columns.filter((c) => c.pk).map((c) => c.name), ["order_id", "pos"]);
  const ref = (t) => s.refs.find((r) => r.from.table === `md2db_a.${t}`);
  assert.deepEqual([ref("orders").from.many, ref("orders").onDelete, ref("profile").from.many], [true, "cascade", false]);
});

test("MySQL and MariaDB", { skip: !process.env.TEST_MYSQL }, async () => {
  const mysql = await import("mysql2/promise");
  const db = await mysql.createConnection({ uri: process.env.TEST_MYSQL, multipleStatements: true });
  await db.query(`set foreign_key_checks = 0; drop table if exists likes, posts, users; set foreign_key_checks = 1;
    create table users (id int unsigned auto_increment primary key, email varchar(190) not null unique comment 'For signing in. @personal', kind enum('a','it''s') not null default 'a', n int default 3, made timestamp default current_timestamp) comment 'Who can sign in';
    create table posts (id int auto_increment primary key, user_id int unsigned not null, title varchar(20) default 'x', foreign key (user_id) references users(id) on delete cascade, key t (title, id));
    create table likes (post_id int, user_id int unsigned, primary key (post_id, user_id), foreign key (post_id) references posts(id), foreign key (user_id) references users(id));`);
  await db.end();
  const { s, column, table } = sync(process.env.TEST_MYSQL);
  assert.equal(table("users").note, "Who can sign in");
  assert.deepEqual([column("users", "email").unique, column("users", "email").note, column("users", "email").meta.classification], [true, "For signing in.", "personal"]);
  assert.deepEqual(s.enums[0].values.map((v) => v.name), ["a", "it's"]);
  assert.equal(column("users", "kind").default, "'a'");
  assert.equal(column("posts", "title").default, "'x'");
  assert.equal(column("users", "n").default, "3");
  assert.ok(column("posts", "id").increment);
  assert.deepEqual(table("posts").indexes.map((i) => i.name), ["t"]);
  assert.equal(s.refs.length, 3);
  assert.equal(s.refs.find((r) => r.from.table === "posts").onDelete, "cascade");
});
