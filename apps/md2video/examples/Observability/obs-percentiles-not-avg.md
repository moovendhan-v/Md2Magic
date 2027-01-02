---
app: md2video
version: 1
title: Why Averages Lie About API Latency
format: tall
theme: light
accent: "#1a4ab7"
transition: fade
voice: bf_emma
music: none
---

# Why Averages Lie About API Latency

@use title

Track p50, p95, and p99 instead of mean response time

@say A 50ms average can easily hide 10% of users waiting four full seconds for checkout.

## Why it matters

@use cards

- :file-text: Tail truth: Real pain lives in p95 and p99
- :activity: Never average p99: Merge histograms, not percentiles
- :check: Pair counts: Always view traffic beside latency

@say Tail truth, Real pain lives in p95 and p99
@say Never average p99, Merge histograms, not percentiles
@say Pair counts, Always view traffic beside latency

## Quick snippet

@use code

```text
90 users: 20ms  |  10 users: 3000ms
Average: 318ms  |  p95: 3000ms
```

@say A 50ms average can easily hide 10% of users waiting four full seconds for checkout.

## The takeaway

@use words

Track p50, p95, and p99 instead of mean response time

@say Keep why averages lie about api latency simple, repeatable, and verified in CI.
