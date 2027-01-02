---
app: md2video
version: 1
title: Stop Prototype Pollution in JS
format: square
theme: dark
accent: "#26d9c3"
transition: cut
voice: am_michael
music: none
---

# Stop Prototype Pollution in JS

@use title

Block __proto__ and constructor keys on object merges

@say Guard deep merge helpers or use Object.create(null) and strict schema validation.

## Practical example

@use code

```ts
const BAD = new Set(["__proto__", "constructor", "prototype"]);
if (BAD.has(key)) continue;
```

@say Block __proto__ and constructor keys on object merges

## Step by step

@use steps

1. Use Map: Baseline current behavior first.
2. Validate JSON: Make the smallest safe change.
3. Keep deps fresh: Monitor after rollout.

@say Start by checking use map.
@say Apply validate json carefully.
@say Finish with keep deps fresh and watch metrics.

## Remember this

@use cards

- :activity: Use Map: Safer than plain objects for dynamic keys
- :check: Validate JSON: Parse through Zod strict schemas
- :circle-check: Keep deps fresh: Patch old merge utilities

@say Use Map, Safer than plain objects for dynamic keys
@say Validate JSON, Parse through Zod strict schemas
@say Keep deps fresh, Patch old merge utilities
