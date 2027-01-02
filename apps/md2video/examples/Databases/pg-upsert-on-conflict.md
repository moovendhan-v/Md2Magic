---
app: md2video
version: 1
title: Atomic Upserts with ON CONFLICT
format: tall
theme: dark
accent: "#4ddb52"
transition: zoom
voice: am_michael
music: none
---

# Atomic Upserts with ON CONFLICT

@use title

Replace check-then-insert races with one SQL statement

@say Use INSERT ... ON CONFLICT DO UPDATE so concurrent writers stay race-free.

## Why it matters

@use cards

- :refresh-cw: No race window: Atomic under heavy concurrency
- :eye: Requires unique: Match a primary or unique index
- :tag: Use EXCLUDED: Reference attempted insert values

@say No race window, Atomic under heavy concurrency
@say Requires unique, Match a primary or unique index
@say Use EXCLUDED, Reference attempted insert values

## Quick snippet

@use code

```sql
INSERT INTO quotas (user_id, used)
VALUES ($1, 1)
ON CONFLICT (user_id)
DO UPDATE SET used = quotas.used + 1;
```

@say Use INSERT ... ON CONFLICT DO UPDATE so concurrent writers stay race-free.

## The takeaway

@use words

Replace check-then-insert races with one SQL statement

@say Keep atomic upserts with on conflict simple, repeatable, and verified in CI.
