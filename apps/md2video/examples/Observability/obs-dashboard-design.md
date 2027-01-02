---
app: md2video
version: 1
title: Design Incident Dashboards That Answer Fast
format: wide
theme: dark
accent: "#6fe345"
transition: sheet
voice: am_michael
music: none
---

# Design Incident Dashboards That Answer Fast

@use title

Put user impact at the top and internals below

@say Order every dashboard top-to-bottom: traffic/errors, latency, dependencies, then CPU/RAM.

## Key points to watch

@use cards

- :refresh-cw: Zero scrolling: First screen answers 'is it broken?'
- :eye: Shared time: Link logs and traces with identical range
- :tag: Mark deploys: Overlay release annotations on graphs

@say Zero scrolling, First screen answers 'is it broken?'
@say Shared time, Link logs and traces with identical range
@say Mark deploys, Overlay release annotations on graphs

## Practical example

@use code

```text
Row 1: User impact (RPS, 5xx %, p95)
Row 2: Dependencies (DB, Redis, external APIs)
Row 3: Compute (CPU, RAM, pool usage)
```

@say Put user impact at the top and internals below

## Rollout checklist

@use checklist

- [x] Zero scrolling verified in staging
- [ ] Shared time verified in staging
- [ ] Mark deploys verified in staging

@say Confirm zero scrolling and shared time before shipping.
