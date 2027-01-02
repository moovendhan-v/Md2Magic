---
app: md2image
version: 1
title: Pick the Right PostgreSQL Index Type
sizes: instagram, linkedin
theme: light
accent: "#11d459"
background: corner
font: narrow
---

# Pick the Right PostgreSQL Index **Type**

@use title
@label Databases

Match B-tree, GIN, GiST, Hash, and BRIN to your queries

## Key takeaways

@use cards
@background plain

- :gauge: Right tool: Match operator class to real SQL
- :clock: Write cost: Every index slows INSERT/UPDATE slightly
- :refresh-cw: Check usage: Drop unused indexes with pg_stat_user_indexes

## Quick reference

@use code

```text
B-tree: default (=, <, >, ORDER BY, LIKE 'abc%')
GIN:    JSONB, arrays, full-text search
BRIN:   huge append-only time-series
GiST:   ranges, PostGIS geo queries
```

## Action checklist

@use checklist
@background plain

- [x] Right tool checked
- [ ] Write cost checked
- [ ] Check usage checked

## Save this **Databases** note

@use title
@background field

Match B-tree, GIN, GiST, Hash, and BRIN to your queries

@button Bookmark for later

```caption
Stop using B-tree blindly — each PostgreSQL index type shines on a specific query pattern.

Match B-tree, GIN, GiST, Hash, and BRIN to your queries

#postgresindextypes #btree #gin #brin
```
