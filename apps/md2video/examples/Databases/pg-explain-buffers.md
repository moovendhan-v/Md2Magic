---
app: md2video
version: 1
title: Read EXPLAIN (ANALYZE, BUFFERS)
format: square
theme: light
accent: "#a3193d"
transition: circle
voice: bm_george
music: none
---

# Read EXPLAIN (ANALYZE, BUFFERS)

@use title

Measure real page reads instead of trusting wall time

@say Always add BUFFERS to EXPLAIN ANALYZE so cache warmth never disguises an expensive query.

## Practical example

@use code

```sql
EXPLAIN (ANALYZE, BUFFERS)
SELECT * FROM orders WHERE id = 42;
```

@say Measure real page reads instead of trusting wall time

## Step by step

@use steps

1. Shared hit: Baseline current behavior first.
2. Shared read: Make the smallest safe change.
3. Actual vs est: Monitor after rollout.

@say Start by checking shared hit.
@say Apply shared read carefully.
@say Finish with actual vs est and watch metrics.

## Remember this

@use cards

- :clock: Shared hit: Served straight from Postgres RAM
- :refresh-cw: Shared read: Fetched from OS or disk
- :eye: Actual vs est: Huge row mismatch flags stale stats

@say Shared hit, Served straight from Postgres RAM
@say Shared read, Fetched from OS or disk
@say Actual vs est, Huge row mismatch flags stale stats
