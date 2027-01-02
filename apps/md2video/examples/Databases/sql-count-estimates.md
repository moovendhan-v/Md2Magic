---
app: md2video
version: 1
title: Fast Approximate Counts in Postgres
format: tall
theme: light
accent: "#27aa3c"
transition: fade
voice: bf_emma
music: none
---

# Fast Approximate Counts in Postgres

@use title

Replace slow exact COUNT(*) on billion-row dashboards

@say Use pg_class reltuples estimates when users only need an approximate total row count.

## Why it matters

@use cards

- :file-text: Full scan trap: MVCC forces exact COUNT(*) to scan
- :activity: Instant stat: Catalog estimate returns immediately
- :check: Keep exact small: Filter tightly when precision matters

@say Full scan trap, MVCC forces exact COUNT(*) to scan
@say Instant stat, Catalog estimate returns immediately
@say Keep exact small, Filter tightly when precision matters

## Quick snippet

@use code

```sql
SELECT reltuples::bigint AS approx_rows
FROM pg_class WHERE relname = 'events';
```

@say Use pg_class reltuples estimates when users only need an approximate total row count.

## The takeaway

@use words

Replace slow exact COUNT(*) on billion-row dashboards

@say Keep fast approximate counts in postgres simple, repeatable, and verified in CI.
