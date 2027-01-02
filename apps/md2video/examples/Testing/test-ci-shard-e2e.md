---
app: md2video
version: 1
title: Shard Slow Playwright Suites Across CI
format: tall
theme: dark
accent: "#4089e7"
transition: zoom
voice: am_michael
music: none
---

# Shard Slow Playwright Suites Across CI

@use title

Cut 16-minute E2E checks down with parallel CI runners

@say Split E2E specs into matrix shards so every PR gets full browser feedback fast.

## Why it matters

@use cards

- :refresh-cw: Fast merges: Linear speedup with runner count
- :eye: Upload traces: Save trace zips only on failure
- :tag: Keep retries low: Fix flaky tests instead of hiding

@say Fast merges, Linear speedup with runner count
@say Upload traces, Save trace zips only on failure
@say Keep retries low, Fix flaky tests instead of hiding

## Quick snippet

@use terminal

```console
$ npx playwright test --shard=1/4
```

@say Split E2E specs into matrix shards so every PR gets full browser feedback fast.

## The takeaway

@use words

Cut 16-minute E2E checks down with parallel CI runners

@say Keep shard slow playwright suites across ci simple, repeatable, and verified in CI.
