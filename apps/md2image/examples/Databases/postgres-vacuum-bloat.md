---
app: md2image
version: 1
title: Why Postgres needs VACUUM
sizes: carousel
theme: dark
accent: "#065f46"
background: grid
font: bold
---

# Why **Postgres needs**<br>VACUUM

@use title
@label PostgreSQL

UPDATE does not overwrite a row — it writes a new version

## What MVCC leaves behind

@use steps

1. UPDATE inserts a brand-new row tuple.
2. Old tuple stays until no transaction needs it.
3. Dead tuples pile up and bloat sequential scans.
4. Autovacuum marks dead space ready for reuse.

## Check dead tuple pressure

@use code
@background plain

```sql bloat.sql
SELECT relname,
       n_live_tup,
       n_dead_tup,
       last_autovacuum
FROM pg_stat_user_tables
ORDER BY n_dead_tup DESC
LIMIT 10;
```

## Three autovacuum habits

@use cards

- :circle-x: Never turn it off: Causes wraparound outages and bloat
- :clock: Watch long transactions: Idle open transactions block cleanup
- :gauge: Tune hot tables: Lower scale factor on high-churn queues

## Maintenance checklist

@use checklist
@background plain

- [x] Alert on long-running idle transactions
- [x] Track oldest transaction age (XID wraparound)
- [ ] Tune per-table autovacuum on queue tables

## Keep autovacuum **healthy**

@use title
@background field

Healthy vacuuming keeps Postgres fast, predictable, and free of emergency rewrites.

@button Save for your DBA notes

```caption
In PostgreSQL, heavy UPDATE/DELETE workloads leave dead tuples behind under MVCC. Keep transactions short, never disable autovacuum, and lower the vacuum threshold on high-churn tables.

#postgresql #database #devops #backend
```
