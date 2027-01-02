---
app: md2video
version: 1
title: Expire MongoDB Documents with TTL
format: tall
theme: dark
accent: "#e3871c"
transition: zoom
voice: am_michael
music: none
---

# Expire MongoDB Documents with TTL

@use title

Purge temporary sessions and OTP codes automatically

@say Create a TTL index on a Date field so MongoDB removes expired documents in the background.

## Why it matters

@use cards

- :activity: Must be Date: Strings or numbers are ignored
- :check: Minute sweep: Check expiry in app for exact timing
- :circle-check: Zero cron jobs: Cleaner than batch delete scripts

@say Must be Date, Strings or numbers are ignored
@say Minute sweep, Check expiry in app for exact timing
@say Zero cron jobs, Cleaner than batch delete scripts

## Quick snippet

@use code

```js
db.sessions.createIndex(
  { expiresAt: 1 },
  { expireAfterSeconds: 0 }
);
```

@say Create a TTL index on a Date field so MongoDB removes expired documents in the background.

## The takeaway

@use words

Purge temporary sessions and OTP codes automatically

@say Keep expire mongodb documents with ttl simple, repeatable, and verified in CI.
