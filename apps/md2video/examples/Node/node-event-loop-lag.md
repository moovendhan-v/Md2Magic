---
app: md2video
version: 1
title: Detect Event Loop Blocking Fast
format: tall
theme: light
accent: "#7718a5"
transition: zoom
voice: bf_emma
music: none
---

# Detect Event Loop Blocking Fast

@use title

Measure event loop delay so slow sync code never hides

@say Monitor monitorEventLoopDelay() and expose p99 lag as a metric alongside HTTP latency.

## Why it matters

@use cards

- :clock: Early warning: Spikes before HTTP timeouts pile up
- :refresh-cw: Common culprits: Sync fs, giant JSON.parse, bad regex
- :eye: Alert p99: Page if lag climbs persistently

@say Early warning, Spikes before HTTP timeouts pile up
@say Common culprits, Sync fs, giant JSON.parse, bad regex
@say Alert p99, Page if lag climbs persistently

## Quick snippet

@use code

```ts
import { monitorEventLoopDelay } from "node:perf_hooks";
const h = monitorEventLoopDelay({ resolution: 20 });
h.enable();
```

@say Monitor monitorEventLoopDelay() and expose p99 lag as a metric alongside HTTP latency.

## The takeaway

@use words

Measure event loop delay so slow sync code never hides

@say Keep detect event loop blocking fast simple, repeatable, and verified in CI.
