---
app: md2video
version: 1
title: Understand JavaScript Closures
format: square
theme: dark
accent: "#2ebcd1"
transition: circle
voice: af_heart
music: none
---

# Understand JavaScript Closures

@use title

Debug stale captured variables inside timers and handlers

@say A closure captures the lexical binding — watch loops, callbacks, and React effects holding old values.

## Practical example

@use code

```js
function makeCounter() {
  let n = 0;
  return () => ++n;
}
```

@say Debug stale captured variables inside timers and handlers

## Step by step

@use steps

1. Private state: Baseline current behavior first.
2. Memory note: Make the smallest safe change.
3. Loop safe: Monitor after rollout.

@say Start by checking private state.
@say Apply memory note carefully.
@say Finish with loop safe and watch metrics.

## Remember this

@use cards

- :activity: Private state: Clean encapsulation without classes
- :check: Memory note: Long-lived closures retain referenced objects
- :circle-check: Loop safe: Use let instead of var inside for-loops

@say Private state, Clean encapsulation without classes
@say Memory note, Long-lived closures retain referenced objects
@say Loop safe, Use let instead of var inside for-loops
