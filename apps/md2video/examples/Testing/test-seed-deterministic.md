---
app: md2video
version: 1
title: Use Deterministic Seeds for Random Tests
format: tall
theme: light
accent: "#1bc08d"
transition: push
voice: bf_emma
music: none
---

# Use Deterministic Seeds for Random Tests

@use title

Make property and fuzz tests reproducible when they fail

@say Seed random generators and print the failing seed so any CI failure replays identically locally.

## Why it matters

@use cards

- :layers: Zero mystery: Replay exact failing input in seconds
- :gauge: Wider coverage: Explore shapes hand-written cases miss
- :clock: Fast check: Works cleanly with fast-check

@say Zero mystery, Replay exact failing input in seconds
@say Wider coverage, Explore shapes hand-written cases miss
@say Fast check, Works cleanly with fast-check

## Quick snippet

@use code

```ts
const seed = Number(process.env.SEED ?? 42);
// Print seed on failure for instant local replay
```

@say Seed random generators and print the failing seed so any CI failure replays identically locally.

## The takeaway

@use words

Make property and fuzz tests reproducible when they fail

@say Keep use deterministic seeds for random tests simple, repeatable, and verified in CI.
