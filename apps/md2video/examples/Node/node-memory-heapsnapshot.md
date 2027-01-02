---
app: md2video
version: 1
title: Track Node Memory Leaks with Heap Snapshots
format: wide
theme: dark
accent: "#2adfac"
transition: wipe
voice: am_michael
music: none
---

# Track Node Memory Leaks with Heap Snapshots

@use title

Compare two heap snapshots to find retained objects

@say Take snapshots before and after repeating load to spot unbounded Maps, arrays, or listeners.

## Key points to watch

@use cards

- :save: Three-snapshot rule: Warm up, snap 1, load, snap 2
- :file-text: Watch retainers: Find what holds dead objects alive
- :activity: Common culprit: Unbounded in-memory caches and listeners

@say Three-snapshot rule, Warm up, snap 1, load, snap 2
@say Watch retainers, Find what holds dead objects alive
@say Common culprit, Unbounded in-memory caches and listeners

## Practical example

@use terminal

```console
$ node --inspect dist/server.js
```

@say Compare two heap snapshots to find retained objects

## Rollout checklist

@use checklist

- [x] Three-snapshot rule verified in staging
- [ ] Watch retainers verified in staging
- [ ] Common culprit verified in staging

@say Confirm three-snapshot rule and watch retainers before shipping.
