---
app: md2image
version: 1
title: Kill the N+1 query performance bug
sizes: carousel, blog
theme: light
accent: "#115e59"
background: paper
font: bold
---

# Kill the **N+1 query**<br>performance bug

@use title
@label Databases

One list endpoint quietly fires dozens of SQL round trips

## The sneaky N+1 loop

@use code
@background plain

```ts bad.ts
const posts = await db.posts.findMany({ take: 20 });
for (const post of posts) {
  post.author = await db.users.findUnique({
    where: { id: post.authorId },
  });
}
```

## Fetch in one JOIN instead

@use code
@background grid

```sql good.sql
SELECT p.id, p.title, u.name AS author_name
FROM posts p
JOIN users u ON u.id = p.author_id
ORDER BY p.created_at DESC
LIMIT 20;
```

## How to spot N+1 fast

@use cards

- :activity: Log query count per request: Jump in count flags loops
- :eye: Check ORM traces: Look for identical SELECTs repeating
- :clock: Local latency lies: Round trips hurt far more over VPC networks

## Fix checklist

@use checklist
@background plain

- [x] Use JOIN or ORM include/with eager loading
- [x] Batch manual lookups with WHERE id = ANY($1)
- [ ] Assert max query count in integration tests

## Fetch sets, **not rows**

@use title
@background field

Databases are built to join twenty rows once, not answer twenty separate round trips.

@button Save for code reviews

```caption
N+1 queries pass unnoticed in local dev where Postgres is 0.2ms away. In production across a network hop, twenty tiny queries stack into real latency. Assert query counts in tests so loops never sneak back.

#postgresql #sql #backend #orm
```
