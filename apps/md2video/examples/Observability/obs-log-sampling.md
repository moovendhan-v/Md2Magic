---
app: md2video
version: 1
title: Trim Debug Noise Without Losing Errors
format: square
theme: dark
accent: "#cc38dc"
transition: slide
voice: am_michael
music: none
---

# Trim Debug Noise Without Losing Errors

@use title

Sample repetitive health-check and high-QPS info logs

@say Skip /healthz access logs and sample routine successes while keeping 100% of warnings and errors.

## Practical example

@use code

```text
Keep 100%: warn, error, fatal, audit events
Skip/sample: /healthz, high-volume 200 OK reads
```

@say Sample repetitive health-check and high-QPS info logs

## Step by step

@use steps

1. Huge savings: Baseline current behavior first.
2. Cleaner search: Make the smallest safe change.
3. Consistent rule: Monitor after rollout.

@say Start by checking huge savings.
@say Apply cleaner search carefully.
@say Finish with consistent rule and watch metrics.

## Remember this

@use cards

- :server: Huge savings: Cuts ingestion bills dramatically
- :network: Cleaner search: Real events stop drowning in noise
- :save: Consistent rule: Filter centrally at collector too

@say Huge savings, Cuts ingestion bills dramatically
@say Cleaner search, Real events stop drowning in noise
@say Consistent rule, Filter centrally at collector too
