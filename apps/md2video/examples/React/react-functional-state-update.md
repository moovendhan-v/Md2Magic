---
app: md2video
version: 1
title: Use Functional Updates for Prev State
format: square
theme: dark
accent: "#1797e8"
transition: slide
voice: am_michael
music: none
---

# Use Functional Updates for Prev State

@use title

Fix stale closures when updating counters or toggles

@say Pass an updater function (prev => ...) when new state depends on the previous state value.

## Practical example

@use diff

```diff
-setCount(count + 1);
+setCount((prev) => prev + 1);
```

@say Fix stale closures when updating counters or toggles

## Step by step

@use steps

1. Batch safe: Baseline current behavior first.
2. Stable callbacks: Make the smallest safe change.
3. Always clear: Monitor after rollout.

@say Start by checking batch safe.
@say Apply stable callbacks carefully.
@say Finish with always clear and watch metrics.

## Remember this

@use cards

- :activity: Batch safe: Multiple rapid updates never overwrite
- :check: Stable callbacks: Fewer useEffect dependency loops
- :circle-check: Always clear: Communicates dependency explicitly

@say Batch safe, Multiple rapid updates never overwrite
@say Stable callbacks, Fewer useEffect dependency loops
@say Always clear, Communicates dependency explicitly
