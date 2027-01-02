---
app: md2image
version: 1
title: Measure Real Latency with performance.now()
sizes: linkedin, x
theme: light
accent: "#20aa1d"
background: dots
font: clean
---

# Measure Real Latency with **performance.now()**

@use title
@label Node

Benchmark code cleanly without noisy Date.now() jumps

## Step by step

@use steps
@background plain

1. Sub-ms precision: High-resolution monotonic clock
2. Avoid cold skew: Warm up V8 JIT before measuring
3. Prod realism: Benchmark real payloads, not empty loops

## At a glance

@use code

```js
const t0 = performance.now();
await runTask();
const ms = performance.now() - t0;
```

## Quick check

@use checklist
@background plain

- [x] Sub-ms precision checked
- [ ] Avoid cold skew checked
- [ ] Prod realism checked

## Keep it **simple**

@use punch

```caption
Use node:perf_hooks timers and warm up loops before trusting micro-benchmarks.

Benchmark code cleanly without noisy Date.now() jumps

#performancenow #nodebenchmark
```
