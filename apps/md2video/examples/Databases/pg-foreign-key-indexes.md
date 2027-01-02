---
app: md2video
version: 1
title: Always Index Foreign Key Columns
format: square
theme: dark
accent: "#17e863"
transition: circle
voice: am_michael
music: none
---

# Always Index Foreign Key Columns

@use title

Stop slow parent deletes and cascading locks

@say PostgreSQL does not auto-index foreign keys — index them manually to speed joins and deletes.

## Practical example

@use code

```sql
CREATE INDEX order_items_order_id_idx
ON order_items (order_id);
```

@say Stop slow parent deletes and cascading locks

## Step by step

@use steps

1. Silent default: Baseline current behavior first.
2. Delete spike: Make the smallest safe change.
3. Audit schema: Monitor after rollout.

@say Start by checking silent default.
@say Apply delete spike carefully.
@say Finish with audit schema and watch metrics.

## Remember this

@use cards

- :activity: Silent default: Postgres skips FK indexes automatically
- :check: Delete spike: Deleting one parent scans whole child table
- :circle-check: Audit schema: Query pg_constraint for unindexed FKs

@say Silent default, Postgres skips FK indexes automatically
@say Delete spike, Deleting one parent scans whole child table
@say Audit schema, Query pg_constraint for unindexed FKs
