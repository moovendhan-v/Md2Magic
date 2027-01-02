---
app: md2video
version: 1
title: Reliable Events with Redis Streams
format: tall
theme: light
accent: "#1d299f"
transition: zoom
voice: bm_george
music: none
---

# Reliable Events with Redis Streams

@use title

Process ordered messages with consumer groups and ACKs

@say Use Redis Streams instead of Pub/Sub when dropped messages during restarts are unacceptable.

## Why it matters

@use cards

- :clock: Pub/Sub is fire-and-forget: Offline listeners miss events
- :refresh-cw: Consumer groups: Balance work and replay unacked
- :eye: Trim safely: Cap length with MAXLEN ~

@say Pub/Sub is fire-and-forget, Offline listeners miss events
@say Consumer groups, Balance work and replay unacked
@say Trim safely, Cap length with MAXLEN ~

## Quick snippet

@use terminal

```console
> XADD orders * id 42 amount 2500
> XREADGROUP GROUP workers w1 COUNT 1 STREAMS orders >
```

@say Use Redis Streams instead of Pub/Sub when dropped messages during restarts are unacceptable.

## The takeaway

@use words

Process ordered messages with consumer groups and ACKs

@say Keep reliable events with redis streams simple, repeatable, and verified in CI.
