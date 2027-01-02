---
app: md2video
version: 1
title: Spread Hot DynamoDB Keys with Sharding
format: tall
theme: dark
accent: "#3aee6e"
transition: push
voice: af_heart
music: none
---

# Spread Hot DynamoDB Keys with Sharding

@use title

Eliminate throttling on viral counters or event dates

@say Append a small random suffix to partition keys on high-write buckets and scatter-gather reads.

## Why it matters

@use cards

- :refresh-cw: 10x write headroom: Spreads load across partitions
- :eye: Read fan-out: Sum all shards during low-QPS reports
- :tag: Use selectively: Only on genuinely skewed keys

@say 10x write headroom, Spreads load across partitions
@say Read fan-out, Sum all shards during low-QPS reports
@say Use selectively, Only on genuinely skewed keys

## Quick snippet

@use code

```ts
const shard = Math.floor(Math.random() * 10);
const PK = `CLICKS#2026-11-01#${shard}`;
```

@say Append a small random suffix to partition keys on high-write buckets and scatter-gather reads.

## The takeaway

@use words

Eliminate throttling on viral counters or event dates

@say Keep spread hot dynamodb keys with sharding simple, repeatable, and verified in CI.
