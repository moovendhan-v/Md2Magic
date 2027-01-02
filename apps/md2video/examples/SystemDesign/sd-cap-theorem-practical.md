---
app: md2video
version: 1
title: Practical CAP Theorem Without Jargon
format: square
theme: dark
accent: "#d7971d"
transition: cut
voice: af_heart
music: none
---

# Practical CAP Theorem Without Jargon

@use title

Know what happens during real network partitions

@say During a split, choose rejecting writes (CP) for balances or accepting divergent writes (AP) for carts.

## Practical example

@use code

```text
Partition occurs:
CP -> block write to protect exactness (e.g. bank balance)
AP -> accept write & reconcile later (e.g. shopping cart)
```

@say Know what happens during real network partitions

## Step by step

@use steps

1. P is reality: Baseline current behavior first.
2. Per feature: Make the smallest safe change.
3. Measure latency: Monitor after rollout.

@say Start by checking p is reality.
@say Apply per feature carefully.
@say Finish with measure latency and watch metrics.

## Remember this

@use cards

- :circle-check: P is reality: Networks always partition eventually
- :layers: Per feature: One app mixes CP and AP thoughtfully
- :gauge: Measure latency: Even without splits, sync costs RTT

@say P is reality, Networks always partition eventually
@say Per feature, One app mixes CP and AP thoughtfully
@say Measure latency, Even without splits, sync costs RTT
