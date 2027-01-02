---
app: md2video
version: 1
title: Respect Writable Stream Backpressure
format: tall
theme: dark
accent: "#4dd3db"
transition: push
voice: am_michael
music: none
---

# Respect Writable Stream Backpressure

@use title

Pause reading when stream.write() returns false

@say Wait for the drain event when writing fast streams to avoid ballooning Node heap memory.

## Why it matters

@use cards

- :refresh-cw: Memory bound: Stops gigabytes buffering in user RAM
- :eye: Simpler path: Use stream pipeline() whenever possible
- :tag: Watch slow clients: Protects SSE and file download routes

@say Memory bound, Stops gigabytes buffering in user RAM
@say Simpler path, Use stream pipeline() whenever possible
@say Watch slow clients, Protects SSE and file download routes

## Quick snippet

@use code

```ts
if (!dest.write(chunk)) {
  await once(dest, "drain");
}
```

@say Wait for the drain event when writing fast streams to avoid ballooning Node heap memory.

## The takeaway

@use words

Pause reading when stream.write() returns false

@say Keep respect writable stream backpressure simple, repeatable, and verified in CI.
