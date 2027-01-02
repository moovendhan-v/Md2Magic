---
app: md2video
version: 1
title: Cut Latency with Redis Pipelining
format: wide
theme: light
accent: "#c9138d"
transition: wipe
voice: bf_emma
music: none
---

# Cut Latency with Redis Pipelining

@use title

Batch dozens of independent commands in one round trip

@say Use Redis pipelines to eliminate per-command network round-trip overhead in loops.

## Key points to watch

@use cards

- :layers: One RTT: Sends all commands together over TCP
- :gauge: Keep batches sane: Chunk thousands into groups
- :clock: Atomic variant: Use MULTI/EXEC when needed

@say One RTT, Sends all commands together over TCP
@say Keep batches sane, Chunk thousands into groups
@say Atomic variant, Use MULTI/EXEC when needed

## Practical example

@use code

```ts
const pipe = redis.multi();
for (const id of ids) pipe.get(`user:${id}`);
const users = await pipe.exec();
```

@say Batch dozens of independent commands in one round trip

## Rollout checklist

@use checklist

- [x] One RTT verified in staging
- [ ] Keep batches sane verified in staging
- [ ] Atomic variant verified in staging

@say Confirm one rtt and keep batches sane before shipping.
