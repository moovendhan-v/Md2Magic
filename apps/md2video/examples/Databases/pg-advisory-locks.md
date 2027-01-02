---
app: md2video
version: 1
title: Coordinate Cron Tasks with Advisory Locks
format: tall
theme: light
accent: "#1fa89b"
transition: fade
voice: bm_george
music: none
---

# Coordinate Cron Tasks with Advisory Locks

@use title

Acquire lightweight app-level locks right inside Postgres

@say Use pg_try_advisory_lock to prevent duplicate scheduled jobs without adding Redis.

## Why it matters

@use cards

- :database: Session scoped: Auto-releases if connection drops
- :server: Zero extra infra: Reuses your existing database
- :network: Clear IDs: Document lock integer keys centrally

@say Session scoped, Auto-releases if connection drops
@say Zero extra infra, Reuses your existing database
@say Clear IDs, Document lock integer keys centrally

## Quick snippet

@use code

```sql
SELECT pg_try_advisory_lock(849201);
```

@say Use pg_try_advisory_lock to prevent duplicate scheduled jobs without adding Redis.

## The takeaway

@use words

Acquire lightweight app-level locks right inside Postgres

@say Keep coordinate cron tasks with advisory locks simple, repeatable, and verified in CI.
