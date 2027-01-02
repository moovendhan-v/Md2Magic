---
app: md2video
version: 1
title: Ship Faster with Trunk-Based Development
format: square
theme: light
accent: "#9a1ebe"
transition: cut
voice: bm_george
music: none
---

# Ship Faster with Trunk-Based Development

@use title

Replace month-long feature branches with tiny daily PRs

@say Merge small, reversible commits behind feature flags to eliminate painful merge conflicts.

## Practical example

@use code

```text
Small PRs (<300 lines) -> fast review -> deploy daily
Long branches -> stale conflicts -> risky big-bang releases
```

@say Replace month-long feature branches with tiny daily PRs

## Step by step

@use steps

1. Faster reviews: Baseline current behavior first.
2. Lower risk: Make the smallest safe change.
3. Pair flags: Monitor after rollout.

@say Start by checking faster reviews.
@say Apply lower risk carefully.
@say Finish with pair flags and watch metrics.

## Remember this

@use cards

- :layers: Faster reviews: Teammates actually read small diffs
- :gauge: Lower risk: Tiny change means easy root cause
- :clock: Pair flags: Hide unfinished UI until launch day

@say Faster reviews, Teammates actually read small diffs
@say Lower risk, Tiny change means easy root cause
@say Pair flags, Hide unfinished UI until launch day
