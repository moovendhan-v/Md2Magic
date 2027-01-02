---
app: md2video
version: 1
title: Composite Index Column Order
format: wide
theme: light
accent: "#159e63"
transition: dip
voice: bm_george
music: none
---

# Composite Index Column Order

@use title

Follow the equality-first, range-second B-tree rule

@say Put equality predicates before range columns so PostgreSQL uses every key in a composite index.

## Key points to watch

@use cards

- :check: Equality first: Exact match narrows B-tree immediately
- :circle-check: Range next: Date or amount scans one slice
- :layers: Leftmost prefix: Covers tenant_id-only queries too

@say Equality first, Exact match narrows B-tree immediately
@say Range next, Date or amount scans one slice
@say Leftmost prefix, Covers tenant_id-only queries too

## Practical example

@use code

```sql
CREATE INDEX orders_eq_range_idx
ON orders (tenant_id, status, created_at DESC);
```

@say Follow the equality-first, range-second B-tree rule

## Rollout checklist

@use checklist

- [x] Equality first verified in staging
- [ ] Range next verified in staging
- [ ] Leftmost prefix verified in staging

@say Confirm equality first and range next before shipping.
