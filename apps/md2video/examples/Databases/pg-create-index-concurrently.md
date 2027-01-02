---
app: md2video
version: 1
title: Build Indexes Without Blocking Writes
format: tall
theme: dark
accent: "#2c53dd"
transition: push
voice: af_heart
music: none
---

# Build Indexes Without Blocking Writes

@use title

Always use CONCURRENTLY on busy production tables

@say Create and drop large PostgreSQL indexes without holding write locks on active tables.

## Why it matters

@use cards

- :save: No transaction: Run outside BEGIN/COMMIT blocks
- :file-text: Check validity: Drop INVALID index if interrupted
- :activity: Takes longer: Trades build time for zero write outage

@say No transaction, Run outside BEGIN/COMMIT blocks
@say Check validity, Drop INVALID index if interrupted
@say Takes longer, Trades build time for zero write outage

## Quick snippet

@use code

```sql
CREATE INDEX CONCURRENTLY orders_user_idx
ON orders (user_id);
```

@say Create and drop large PostgreSQL indexes without holding write locks on active tables.

## The takeaway

@use words

Always use CONCURRENTLY on busy production tables

@say Keep build indexes without blocking writes simple, repeatable, and verified in CI.
