---
app: md2video
version: 1
title: Know How Postgres Plans CTEs
format: wide
theme: dark
accent: "#d241b6"
transition: dip
voice: am_michael
music: none
---

# Know How Postgres Plans CTEs

@use title

Control CTE inlining and materialization cleanly

@say Use AS NOT MATERIALIZED when you want predicates pushed inside a readable WITH query.

## Key points to watch

@use cards

- :server: PG 12+ default: Inlines single-use CTEs automatically
- :network: Force fence: Add MATERIALIZED to compute once
- :save: Measure always: Check EXPLAIN on complex joins

@say PG 12+ default, Inlines single-use CTEs automatically
@say Force fence, Add MATERIALIZED to compute once
@say Measure always, Check EXPLAIN on complex joins

## Practical example

@use code

```sql
WITH recent AS NOT MATERIALIZED (
  SELECT * FROM orders WHERE created_at > now() - interval '7d'
)
SELECT count(*) FROM recent WHERE status = 'paid';
```

@say Control CTE inlining and materialization cleanly

## Rollout checklist

@use checklist

- [x] PG 12+ default verified in staging
- [ ] Force fence verified in staging
- [ ] Measure always verified in staging

@say Confirm pg 12+ default and force fence before shipping.
