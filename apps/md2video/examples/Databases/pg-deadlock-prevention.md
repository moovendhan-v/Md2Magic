---
app: md2video
version: 1
title: Prevent Database Deadlocks
format: wide
theme: light
accent: "#134a95"
transition: sheet
voice: bm_george
music: none
---

# Prevent Database Deadlocks

@use title

Update rows in deterministic ID order across transactions

@say Stop mutual lock cycles by sorting updated row IDs consistently before running updates.

## Key points to watch

@use cards

- :network: Same order: Eliminates circular wait immediately
- :save: Short scope: Commit quickly to release locks
- :file-text: Retry 40P01: Handle rare residual deadlocks cleanly

@say Same order, Eliminates circular wait immediately
@say Short scope, Commit quickly to release locks
@say Retry 40P01, Handle rare residual deadlocks cleanly

## Practical example

@use code

```sql
-- Always lock account IDs in ascending order
SELECT id FROM accounts WHERE id = ANY($1)
ORDER BY id FOR UPDATE;
```

@say Update rows in deterministic ID order across transactions

## Rollout checklist

@use checklist

- [x] Same order verified in staging
- [ ] Short scope verified in staging
- [ ] Retry 40P01 verified in staging

@say Confirm same order and short scope before shipping.
