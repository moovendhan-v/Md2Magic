---
app: md2video
version: 1
title: Offload CPU Work to Worker Threads
format: square
theme: dark
accent: "#45ed86"
transition: circle
voice: am_michael
music: none
---

# Offload CPU Work to Worker Threads

@use title

Stop image resizing or JSON crunching from blocking HTTP

@say Move heavy synchronous CPU loops off the single event loop into Node worker_threads.

## Practical example

@use code

```ts
import { Worker } from "node:worker_threads";
const w = new Worker("./hash.js", { workerData: payload });
```

@say Stop image resizing or JSON crunching from blocking HTTP

## Step by step

@use steps

1. Keep loop free: Baseline current behavior first.
2. Transfer buffers: Make the smallest safe change.
3. Pool workers: Monitor after rollout.

@say Start by checking keep loop free.
@say Apply transfer buffers carefully.
@say Finish with pool workers and watch metrics.

## Remember this

@use cards

- :gauge: Keep loop free: Event loop handles I/O, workers crunch CPU
- :clock: Transfer buffers: Zero-copy ArrayBuffer handoffs
- :refresh-cw: Pool workers: Reuse threads instead of spawning per req

@say Keep loop free, Event loop handles I/O, workers crunch CPU
@say Transfer buffers, Zero-copy ArrayBuffer handoffs
@say Pool workers, Reuse threads instead of spawning per req
