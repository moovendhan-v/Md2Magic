---
app: md2video
version: 1
title: Stop Metric Cardinality Explosions
format: square
theme: light
accent: "#0da537"
transition: slide
voice: bm_george
music: none
---

# Stop Metric Cardinality Explosions

@use title

Never put userId or email inside Prometheus labels

@say High-cardinality labels explode time-series memory and crash monitoring stacks.

## Practical example

@use diff

```diff
-httpRequests.inc({ route, userId });
+httpRequests.inc({ route, status });
```

@say Never put userId or email inside Prometheus labels

## Step by step

@use steps

1. Safe labels: Baseline current behavior first.
2. High details: Make the smallest safe change.
3. Normalize URLs: Monitor after rollout.

@say Start by checking safe labels.
@say Apply high details carefully.
@say Finish with normalize urls and watch metrics.

## Remember this

@use cards

- :check: Safe labels: method, route template, status class
- :circle-check: High details: Put userId and orderId in logs and traces
- :layers: Normalize URLs: Use /users/:id, never raw IDs

@say Safe labels, method, route template, status class
@say High details, Put userId and orderId in logs and traces
@say Normalize URLs, Use /users/,id, never raw IDs
