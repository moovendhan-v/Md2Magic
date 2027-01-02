---
app: md2video
version: 1
title: UUIDv7 vs Random UUIDv4 Primary Keys
format: tall
theme: light
accent: "#d06216"
transition: push
voice: bm_george
music: none
---

# UUIDv7 vs Random UUIDv4 Primary Keys

@use title

Stop random index fragmentation with time-ordered IDs

@say Use time-sorted UUIDv7 or BIGSERIAL keys for high-insert PostgreSQL primary keys.

## Why it matters

@use cards

- :eye: Better cache: Recent keys stay packed in hot pages
- :tag: Safe public ID: Avoids exposing sequential row counts
- :database: Sort naturally: Chronological order built right in

@say Better cache, Recent keys stay packed in hot pages
@say Safe public ID, Avoids exposing sequential row counts
@say Sort naturally, Chronological order built right in

## Quick snippet

@use code

```text
UUIDv4: random  -> scattered B-tree inserts
UUIDv7: ordered -> append-friendly B-tree pages
```

@say Use time-sorted UUIDv7 or BIGSERIAL keys for high-insert PostgreSQL primary keys.

## The takeaway

@use words

Stop random index fragmentation with time-ordered IDs

@say Keep uuidv7 vs random uuidv4 primary keys simple, repeatable, and verified in CI.
