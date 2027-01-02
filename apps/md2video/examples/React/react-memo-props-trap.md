---
app: md2video
version: 1
title: Why React.memo Breaks with Inline Objects
format: square
theme: light
accent: "#379a18"
transition: cut
voice: bm_george
music: none
---

# Why React.memo Breaks with Inline Objects

@use title

Stabilize callbacks and objects only when memoizing children

@say Inline object and arrow props create fresh references every render, bypassing React.memo.

## Practical example

@use diff

```diff
-<Chart options={{ color: "red" }} />
+const OPTS = { color: "red" };
+<Chart options={OPTS} />
```

@say Stabilize callbacks and objects only when memoizing children

## Step by step

@use steps

1. Reference check: Baseline current behavior first.
2. Constants outside: Make the smallest safe change.
3. Skip guessing: Monitor after rollout.

@say Start by checking reference check.
@say Apply constants outside carefully.
@say Finish with skip guessing and watch metrics.

## Remember this

@use cards

- :check: Reference check: memo uses shallow Object.is
- :circle-check: Constants outside: Move static objects to module scope
- :layers: Skip guessing: Measure render cost in Profiler

@say Reference check, memo uses shallow Object.is
@say Constants outside, Move static objects to module scope
@say Skip guessing, Measure render cost in Profiler
