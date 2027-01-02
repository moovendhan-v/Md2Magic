---
app: md2video
version: 1
title: Gradual Canary Rollouts Explained
format: tall
theme: light
accent: "#5a13b4"
transition: fade
voice: bm_george
music: none
---

# Gradual Canary Rollouts Explained

@use title

Catch bad releases on 5% of traffic before hitting everyone

@say Shift a small slice of live traffic to the new version, watch errors and latency, then promote.

## Why it matters

@use cards

- :database: Small blast radius: Protects 95% of users during bugs
- :server: Automated gates: Roll back on metric breach
- :network: Works great: Pair with ALB target weights or Argo Rollouts

@say Small blast radius, Protects 95% of users during bugs
@say Automated gates, Roll back on metric breach
@say Works great, Pair with ALB target weights or Argo Rollouts

## Quick snippet

@use code

```text
5% (5 min) -> 25% (10 min) -> 50% -> 100%
Abort automatically if 5xx or p95 breaches threshold
```

@say Shift a small slice of live traffic to the new version, watch errors and latency, then promote.

## The takeaway

@use words

Catch bad releases on 5% of traffic before hitting everyone

@say Keep gradual canary rollouts explained simple, repeatable, and verified in CI.
