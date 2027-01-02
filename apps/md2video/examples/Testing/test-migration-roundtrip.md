---
app: md2video
version: 1
title: Test Migrations Up and Down in CI
format: wide
theme: light
accent: "#c42139"
transition: sheet
voice: bf_emma
music: none
---

# Test Migrations Up and Down in CI

@use title

Verify fresh databases and rollbacks apply cleanly

@say Apply all schema migrations from scratch and run smoke queries on every pull request.

## Key points to watch

@use cards

- :eye: Catch syntax early: No broken SQL hitting staging
- :tag: Rollback safe: Proves down step actually works
- :database: Fresh boot check: Ensures new envs build cleanly

@say Catch syntax early, No broken SQL hitting staging
@say Rollback safe, Proves down step actually works
@say Fresh boot check, Ensures new envs build cleanly

## Practical example

@use terminal

```console
$ migrate up && migrate down 1 && migrate up
```

@say Verify fresh databases and rollbacks apply cleanly

## Rollout checklist

@use checklist

- [x] Catch syntax early verified in staging
- [ ] Rollback safe verified in staging
- [ ] Fresh boot check verified in staging

@say Confirm catch syntax early and rollback safe before shipping.
