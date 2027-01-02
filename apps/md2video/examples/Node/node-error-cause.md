---
app: md2video
version: 1
title: Chain Error Context Using Error cause
format: square
theme: dark
accent: "#77e43a"
transition: circle
voice: af_heart
music: none
---

# Chain Error Context Using Error cause

@use title

Preserve root stack traces across service boundaries

@say Pass { cause: err } when wrapping low-level errors so debugging keeps the full failure chain.

## Practical example

@use code

```ts
throw new Error("Charge failed", { cause: err });
```

@say Preserve root stack traces across service boundaries

## Step by step

@use steps

1. Full context: Baseline current behavior first.
2. Native JS/Node: Make the smallest safe change.
3. Avoid re-logging: Monitor after rollout.

@say Start by checking full context.
@say Apply native js/node carefully.
@say Finish with avoid re-logging and watch metrics.

## Remember this

@use cards

- :tag: Full context: Keeps both business message and root error
- :database: Native JS/Node: Supported in modern runtimes and loggers
- :server: Avoid re-logging: Log once cleanly at the top boundary

@say Full context, Keeps both business message and root error
@say Native JS/Node, Supported in modern runtimes and loggers
@say Avoid re-logging, Log once cleanly at the top boundary
