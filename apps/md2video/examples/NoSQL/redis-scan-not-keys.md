---
app: md2video
version: 1
title: Never Run KEYS * in Production
format: square
theme: dark
accent: "#87e74b"
transition: circle
voice: af_heart
music: none
---

# Never Run KEYS * in Production

@use title

Iterate Redis keys safely with non-blocking SCAN

@say Replace O(N) blocking KEYS commands with cursor-based SCAN to keep production responsive.

## Practical example

@use terminal

```console
> SCAN 0 MATCH session:* COUNT 100
```

@say Iterate Redis keys safely with non-blocking SCAN

## Step by step

@use steps

1. KEYS freezes all: Baseline current behavior first.
2. SCAN yields: Make the smallest safe change.
3. Track prefix: Monitor after rollout.

@say Start by checking keys freezes all.
@say Apply scan yields carefully.
@say Finish with track prefix and watch metrics.

## Remember this

@use cards

- :gauge: KEYS freezes all: Single-threaded event loop blocks
- :clock: SCAN yields: Walks hash slots in tiny increments
- :refresh-cw: Track prefix: Prefer Sets over scanning millions

@say KEYS freezes all, Single-threaded event loop blocks
@say SCAN yields, Walks hash slots in tiny increments
@say Track prefix, Prefer Sets over scanning millions
