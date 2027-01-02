---
app: md2image
version: 1
title: Reduce HOT Update Churn with fillfactor
sizes: carousel
theme: light
accent: "#1086cb"
background: grid
font: narrow
---

# Reduce HOT Update Churn with **fillfactor**

@use title
@label Databases

Leave spare room on update-heavy PostgreSQL table pages

## Key takeaways

@use cards
@background plain

- :activity: HOT benefit: Skips rewriting unchanged B-tree indexes
- :check: Update-heavy only: Keep 100 on append-only logs
- :circle-check: Pair vacuum: Combine with tuned autovacuum thresholds

## Quick reference

@use code

```sql
ALTER TABLE counters SET (fillfactor = 80);
```

## Action checklist

@use checklist
@background plain

- [x] HOT benefit checked
- [ ] Update-heavy only checked
- [ ] Pair vacuum checked

## Save this **Databases** note

@use title
@background field

Leave spare room on update-heavy PostgreSQL table pages

@button Bookmark for later

```caption
Lower fillfactor (e.g. 80) on hot counter rows so updates stay Heap-Only Tuples without index writes.

Leave spare room on update-heavy PostgreSQL table pages

#postgresfillfactor #hotupdate #tuning
```
