---
app: md2video
version: 1
title: Always Set Outbound HTTP Timeouts
format: tall
theme: light
accent: "#14bd5a"
transition: zoom
voice: bm_george
music: none
---

# Always Set Outbound HTTP Timeouts

@use title

Prevent one hung third-party API from stalling all workers

@say Pass AbortSignal.timeout on every fetch call because defaults often wait far too long.

## Why it matters

@use cards

- :file-text: No infinite hang: Free sockets on stalled upstreams
- :activity: Shorter than server: Keep upstream timeout below route cap
- :check: Map to 504: Return clear timeout error to caller

@say No infinite hang, Free sockets on stalled upstreams
@say Shorter than server, Keep upstream timeout below route cap
@say Map to 504, Return clear timeout error to caller

## Quick snippet

@use code

```ts
const res = await fetch(url, {
  signal: AbortSignal.timeout(3000),
});
```

@say Pass AbortSignal.timeout on every fetch call because defaults often wait far too long.

## The takeaway

@use words

Prevent one hung third-party API from stalling all workers

@say Keep always set outbound http timeouts simple, repeatable, and verified in CI.
