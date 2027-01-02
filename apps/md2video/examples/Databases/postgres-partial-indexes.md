---
app: md2video
version: 1
title: Shrink indexes with Postgres partial indexes
format: wide
theme: light
accent: "#047857"
transition: wipe
voice: bf_emma
music: none
---

# Shrink indexes with Postgres partial indexes

@use title

Stop indexing millions of finished rows nobody queries

@say If ninety-five percent of your jobs are already completed, indexing every row wastes disk space and slows down every insert and update.

## Index only pending work

@use code

```sql partial-index.sql
CREATE INDEX jobs_pending_idx
ON jobs (scheduled_at)
WHERE status = 'pending';
```

@say Adding a WHERE clause builds an index containing only the rows workers actually poll for.
@say Completed and failed rows never bloat the B-tree structure.

## Query must match the predicate

@use code

```sql worker.sql
SELECT id, payload
FROM jobs
WHERE status = 'pending'
  AND scheduled_at <= now()
ORDER BY scheduled_at
LIMIT 10;
```

@say PostgreSQL uses the partial index automatically whenever the query's WHERE clause implies the index predicate.

## Full vs partial index

@use versus

### Full B-tree index

- Stores completed history too
- Larger memory footprint
- More writes on every status flip

### Partial index

- Holds only pending rows
- Stays hot in RAM
- Faster worker polling

@say Use partial indexes for soft-deleted records, pending queues, and unread notifications.

## Verify with EXPLAIN

@use steps

1. Run EXPLAIN ANALYZE on your real query.
2. Confirm Index Scan uses jobs_pending_idx.
3. Check index size with pg_size_pretty.

@say Always verify the planner picks your new partial index under representative data distributions.
