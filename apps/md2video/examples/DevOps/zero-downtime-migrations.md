---
app: md2video
version: 1
title: Zero-downtime database migrations
format: wide
theme: light
accent: "#059669"
transition: push
voice: bf_emma
music: none
---

# Zero-downtime DB migrations

@use title

Change production schemas with expand and contract

@say Dropping or renaming a column in one deploy breaks every old server still running during the rollout. Expand and contract keeps old and new code happy together.

## The four-deploy timeline

@use timeline

- Deploy 1: Add the new nullable column alongside the old one
- Deploy 2: Write both columns and backfill existing rows
- Deploy 3: Switch all application reads to the new column
- Deploy 4: Remove the old column once nothing references it

@say Start by adding the new column without deleting the old one.
@say Next, dual-write to both columns and backfill history in small batches.
@say Then switch reads over to the new column and watch errors closely.
@say Only after old code is gone do you drop the legacy column.

## One-shot vs safe rollout

@use versus

### Single destructive deploy

- Renames column in place
- Old containers fail immediately
- Hard to roll back safely

### Expand and contract

- Additive schema change first
- Both app versions run smoothly
- Roll back code without data loss

@say Destructive migrations couple your database schema to one instant deploy.
@say Expanding first guarantees you can roll back application code cleanly at any point.

## Add the column without locking

@use code

```sql expand.sql
ALTER TABLE users
  ADD COLUMN full_name TEXT;

UPDATE users
SET full_name = first_name || ' ' || last_name
WHERE full_name IS NULL
  AND id BETWEEN 1 AND 10000;
```

@say Adding a nullable column without a table rewrite is instant in modern PostgreSQL.
@say Backfill existing rows in small ID chunks so you never lock hot rows or bloat replication lag.

## Roll out step by step

@use steps

1. Expand: Add nullable column and deploy dual writes.
2. Backfill: Copy historical rows in throttled batches.
3. Contract: Switch reads, verify, then drop old column.

@say Throttle the backfill job and verify row counts match before switching reads.
@say Wait at least one full deploy cycle before dropping the old column.

## Safe-to-drop checklist

@use checklist

- [x] Null count in new column is zero
- [x] App reads 100% from new column
- [ ] Old column unreferenced in code and BI queries
- [ ] Recent backup verified before DROP COLUMN

@say Double-check analytics dashboards and background workers, not just your main API.
@say Verify a fresh backup before running the final destructive migration.
