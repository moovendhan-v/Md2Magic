---
app: md2image
version: 1
title: NULLs Never Collide in SQL UNIQUE Constraints
sizes: square, linkedin
theme: dark
accent: "#49df2a"
background: paper
font: bold
---

# NULLs Never Collide in SQL UNIQUE **Constraints**

@use title
@label Databases

Prevent duplicate optional records with NULLS NOT DISTINCT

## Step by step

@use steps
@background plain

1. Classic surprise: (1, NULL) inserts twice silently
2. PG 15+ fix: Explicit NULLS NOT DISTINCT guard
3. Partial alt: Or use COALESCE inside unique index

## At a glance

@use code

```sql
CREATE UNIQUE INDEX uq_key
ON settings (org_id, scope) NULLS NOT DISTINCT;
```

## Quick check

@use checklist
@background plain

- [x] Classic surprise checked
- [ ] PG 15+ fix checked
- [ ] Partial alt checked

## Keep it **simple**

@use punch

```caption
In standard SQL, two NULLs count as distinct — use Postgres 15+ NULLS NOT DISTINCT when needed.

Prevent duplicate optional records with NULLS NOT DISTINCT

#uniquenullsql #nullsnotdistinct
```
