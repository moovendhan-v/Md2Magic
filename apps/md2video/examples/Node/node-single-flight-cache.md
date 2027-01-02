---
app: md2video
version: 1
title: Deduplicate Concurrent Calls in Node
format: tall
theme: light
accent: "#1f29a8"
transition: zoom
voice: bm_george
music: none
---

# Deduplicate Concurrent Calls in Node

@use title

Share one in-flight promise across duplicate requests

@say Keep a Map of active promises so bursty callers trigger only one upstream fetch.

## Why it matters

@use cards

- :database: Smooths spikes: Cuts duplicate work during bursts
- :server: Always delete: Clean map entry inside finally block
- :network: Pair short TTL: Combine with Redis for cross-instance

@say Smooths spikes, Cuts duplicate work during bursts
@say Always delete, Clean map entry inside finally block
@say Pair short TTL, Combine with Redis for cross-instance

## Quick snippet

@use code

```ts
if (inflight.has(key)) return inflight.get(key);
const p = fn().finally(() => inflight.delete(key));
inflight.set(key, p); return p;
```

@say Keep a Map of active promises so bursty callers trigger only one upstream fetch.

## The takeaway

@use words

Share one in-flight promise across duplicate requests

@say Keep deduplicate concurrent calls in node simple, repeatable, and verified in CI.
