---
app: md2image
version: 1
title: Avoid NULL Traps with NOT EXISTS
sizes: carousel, slide
theme: dark
accent: "#4ddb64"
background: gradient
font: bold
---

# Avoid NULL Traps with NOT **EXISTS**

@use title
@label Databases

Never lose all rows when NOT IN encounters a single NULL

## Copy-paste pattern

@use code
@background plain

```sql
SELECT u.id FROM users u
WHERE NOT EXISTS (
  SELECT 1 FROM bans b WHERE b.user_id = u.id
);
```

## Three things to remember

@use cards

- :layers: Silent bug: NOT IN (1, NULL) evaluates to UNKNOWN
- :gauge: Faster short-circuit: Stops on first matching row
- :clock: Clear intent: Directly expresses absence check

## Before you ship

@use checklist
@background plain

- [x] Silent bug checked
- [ ] Faster short-circuit checked
- [ ] Clear intent checked

## Save this **Databases** note

@use title
@background field

Never lose all rows when NOT IN encounters a single NULL

@button Bookmark for later

```caption
Prefer NOT EXISTS over NOT IN so a stray NULL in a subquery never returns zero results.

Never lose all rows when NOT IN encounters a single NULL

#notexistsvsnotin #sqlnulltrap
```
