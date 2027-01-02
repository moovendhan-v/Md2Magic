---
app: md2video
version: 1
title: Fan-Out on Write vs Read for Feeds
format: square
theme: dark
accent: "#33eb7d"
transition: circle
voice: am_michael
music: none
---

# Fan-Out on Write vs Read for Feeds

@use title

Handle celebrity accounts cleanly with a hybrid feed model

@say Push normal users' posts into follower inboxes on write; merge celebrity posts dynamically on read.

## Practical example

@use code

```text
Normal user (few followers) -> fan-out on write
Celebrity (millions)        -> pull & merge on read
```

@say Handle celebrity accounts cleanly with a hybrid feed model

## Step by step

@use steps

1. Instant home feed: Baseline current behavior first.
2. Avoid write storms: Make the smallest safe change.
3. Hybrid wins: Monitor after rollout.

@say Start by checking instant home feed.
@say Apply avoid write storms carefully.
@say Finish with hybrid wins and watch metrics.

## Remember this

@use cards

- :tag: Instant home feed: Precomputed lists load fast
- :database: Avoid write storms: Celebrities skip million writes
- :server: Hybrid wins: Used by real-world social feeds

@say Instant home feed, Precomputed lists load fast
@say Avoid write storms, Celebrities skip million writes
@say Hybrid wins, Used by real-world social feeds
