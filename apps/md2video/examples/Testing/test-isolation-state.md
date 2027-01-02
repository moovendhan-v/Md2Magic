---
app: md2video
version: 1
title: Isolate Tests From Shared Mutable State
format: square
theme: light
accent: "#bb1665"
transition: cut
voice: bf_emma
music: none
---

# Isolate Tests From Shared Mutable State

@use title

Ensure every test passes alone and in random shuffle order

@say Reset databases, global singletons, and env vars cleanly between tests so order never matters.

## Practical example

@use terminal

```console
$ npx vitest run --sequence.shuffle
```

@say Ensure every test passes alone and in random shuffle order

## Step by step

@use steps

1. No hidden order: Baseline current behavior first.
2. Parallel safe: Make the smallest safe change.
3. Clean fixtures: Monitor after rollout.

@say Start by checking no hidden order.
@say Apply parallel safe carefully.
@say Finish with clean fixtures and watch metrics.

## Remember this

@use cards

- :file-text: No hidden order: Catch leaking globals immediately
- :activity: Parallel safe: Run suites faster across CPU cores
- :check: Clean fixtures: Fresh records per test case

@say No hidden order, Catch leaking globals immediately
@say Parallel safe, Run suites faster across CPU cores
@say Clean fixtures, Fresh records per test case
