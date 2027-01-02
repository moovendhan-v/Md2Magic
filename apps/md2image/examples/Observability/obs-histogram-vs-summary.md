---
app: md2image
version: 1
title: Prometheus Histogram vs Summary Cheat Sheet
sizes: linkedin, x
theme: dark
accent: "#d63d29"
background: corner
font: mono
---

# Prometheus Histogram vs Summary Cheat **Sheet**

@use title
@label Observability

Pick histograms when aggregating latency across many pods

## Step by step

@use steps
@background plain

1. Bucket wisely: Match buckets to your real latency SLO
2. Watch cost: Too many buckets add label series
3. Standard win: Prefer OpenTelemetry native histograms

## At a glance

@use code

```text
Histogram: bucketed, aggregatable across pods (use default)
Summary:   precomputed per pod (cannot sum across fleet)
```

## Quick check

@use checklist
@background plain

- [x] Bucket wisely checked
- [ ] Watch cost checked
- [ ] Standard win checked

## Keep it **simple**

@use punch

```caption
Client summaries cannot be averaged across instances — use histograms for fleet-wide p95/p99.

Pick histograms when aggregating latency across many pods

#prometheushistogramvssummary
```
