---
app: md2video
version: 1
title: DynamoDB Streams Change Feed
format: square
theme: light
accent: "#951d20"
transition: slide
voice: bf_emma
music: none
---

# DynamoDB Streams Change Feed

@use title

React to every table insert and update asynchronously

@say Trigger search indexing or analytics updates reliably whenever items change in DynamoDB.

## Practical example

@use code

```hcl
stream_enabled   = true
stream_view_type = "NEW_AND_OLD_IMAGES"
```

@say React to every table insert and update asynchronously

## Step by step

@use steps

1. Ordered shards: Baseline current behavior first.
2. 24h retention: Make the smallest safe change.
3. View types: Monitor after rollout.

@say Start by checking ordered shards.
@say Apply 24h retention carefully.
@say Finish with view types and watch metrics.

## Remember this

@use cards

- :check: Ordered shards: Preserve per-key event ordering
- :circle-check: 24h retention: Process failures before window closes
- :layers: View types: Pick keys-only to trim payload size

@say Ordered shards, Preserve per-key event ordering
@say 24h retention, Process failures before window closes
@say View types, Pick keys-only to trim payload size
