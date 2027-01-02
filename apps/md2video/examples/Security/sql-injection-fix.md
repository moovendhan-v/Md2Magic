---
app: md2video
version: 1
title: Stop SQL injection in Node.js
format: tall
theme: dark
accent: "#be123c"
transition: cut
voice: am_michael
music: none
---

# Stop SQL injection fast

@use title

Never concatenate user input into a SQL query

@say One template string turns a harmless email search into full database access. Parameterized queries fix the entire bug class.

## The vulnerable query

@use code

```js login.js
const email = req.body.email;
const sql =
  `SELECT id FROM users WHERE email = '${email}'`;

const res = await pool.query(sql);
```

@say When input is interpolated straight into SQL text, the database cannot tell code from data.
@say An attacker sending quotes and OR logic rewrites your WHERE clause.

## Switch to placeholders

@use diff

```diff login.js
 const email = req.body.email;
-const sql =
-  `SELECT id FROM users WHERE email = '${email}'`;
-const res = await pool.query(sql);
+const sql =
+  "SELECT id FROM users WHERE email = $1";
+const res = await pool.query(sql, [email]);
```

@say Replace the template variable with a numbered placeholder such as dollar one.
@say Pass user input in the separate parameter array so Postgres treats it strictly as data.

## Test the attack payload

@use terminal

```console
$ curl -X POST /login \
  -d '{"email":"admin'\'' OR 1=1--"}'
401 Unauthorized
```

@say Send a classic injection payload against your test server.
@say With parameterized queries, Postgres searches literally for that string and returns no user.

## Harden the whole layer

@use checklist

- [x] Use $1 placeholders or ORM bindings
- [x] Allow-list dynamic ORDER BY column names
- [ ] Run app with a least-privilege DB role
- [ ] Lint for string interpolation in query calls

@say Remember that placeholders work for values, not column or table names. Allow-list any dynamic sorting fields.
@say Give the application database user only the permissions it actually needs.

## Never forget this

@use punch

Treat every user string as hostile data.

@say Parameterize every query, even for internal admin routes.
