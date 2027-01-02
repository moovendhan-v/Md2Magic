---
app: md2video
version: 1
title: Catch Accidental Client Bloat Early
format: tall
theme: dark
accent: "#d534cc"
transition: zoom
voice: am_michael
music: none
---

# Catch Accidental Client Bloat Early

@use title

Inspect which npm package pushed your route over budget

@say Run the bundle analyzer before shipping to spot huge icon packs, moment.js, or server leaks.

## Why it matters

@use cards

- :save: Visual treemap: Spot oversized chunks in seconds
- :file-text: Replace heavy libs: Swap moment for Intl or date-fns
- :activity: Track budget: Fail PRs when main chunk jumps

@say Visual treemap, Spot oversized chunks in seconds
@say Replace heavy libs, Swap moment for Intl or date-fns
@say Track budget, Fail PRs when main chunk jumps

## Quick snippet

@use terminal

```console
$ ANALYZE=true npm run build
```

@say Run the bundle analyzer before shipping to spot huge icon packs, moment.js, or server leaks.

## The takeaway

@use words

Inspect which npm package pushed your route over budget

@say Keep catch accidental client bloat early simple, repeatable, and verified in CI.
