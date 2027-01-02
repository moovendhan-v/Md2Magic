---
app: md2image
version: 1
title: Write Clean Readable SQL with CTEs
sizes: carousel
theme: dark
accent: "#e4b93a"
background: plain
font: mono
---

# Write Clean Readable SQL with **CTEs**

@use title
@label Databases

Break 80-line nested subqueries into named logical steps

## Key takeaways

@use cards
@background dots

- :clock: Top-down flow: Reads like prose instead of inside-out
- :refresh-cw: Debug easy: Run each CTE block standalone
- :eye: Reuse safely: Keep complex joins modular

## Quick reference

@use code

```sql
WITH paid AS (
  SELECT user_id, cents FROM orders WHERE status = 'paid'
)
SELECT user_id, SUM(cents) FROM paid GROUP BY 1;
```

## Action checklist

@use checklist
@background dots

- [x] Top-down flow checked
- [ ] Debug easy checked
- [ ] Reuse safely checked

## Save this **Databases** note

@use title
@background field

Break 80-line nested subqueries into named logical steps

@button Bookmark for later

```caption
Name intermediate query stages using WITH clauses so teammates understand SQL quickly.

Break 80-line nested subqueries into named logical steps

#sqlcte #withclause #readability
```
