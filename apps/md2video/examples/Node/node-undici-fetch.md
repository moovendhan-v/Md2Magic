---
app: md2video
version: 1
title: Reuse Undici Agents for High-QPS Fetch
format: square
theme: dark
accent: "#d02538"
transition: cut
voice: am_michael
music: none
---

# Reuse Undici Agents for High-QPS Fetch

@use title

Tune keep-alive and concurrency limits in Node fetch

@say Pass a shared Undici dispatcher to avoid exhausting ephemeral sockets on heavy outbound workloads.

## Practical example

@use code

```ts
import { Agent } from "undici";
const dispatcher = new Agent({ connections: 50 });
```

@say Tune keep-alive and concurrency limits in Node fetch

## Step by step

@use steps

1. Connection reuse: Baseline current behavior first.
2. Always timeout: Make the smallest safe change.
3. Clean close: Monitor after rollout.

@say Start by checking connection reuse.
@say Apply always timeout carefully.
@say Finish with clean close and watch metrics.

## Remember this

@use cards

- :circle-check: Connection reuse: Saves repeated TCP/TLS handshakes
- :layers: Always timeout: Combine with AbortSignal.timeout
- :gauge: Clean close: Call dispatcher.close() on shutdown

@say Connection reuse, Saves repeated TCP/TLS handshakes
@say Always timeout, Combine with AbortSignal.timeout
@say Clean close, Call dispatcher.close() on shutdown
