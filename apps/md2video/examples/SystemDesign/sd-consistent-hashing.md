---
app: md2video
version: 1
title: Balance Shards with Consistent Hashing
format: tall
theme: light
accent: "#22b9b1"
transition: fade
voice: bm_george
music: none
---

# Balance Shards with Consistent Hashing

@use title

Move minimal keys when adding or removing cache nodes

@say Use a hash ring with virtual nodes so scaling a cluster from 4 to 5 nodes avoids wiping every key.

## Why it matters

@use cards

- :layers: Smooth scale: Cache hit ratio stays high on resize
- :gauge: Virtual nodes: Even out hot spots across servers
- :clock: Used everywhere: Redis Cluster, DynamoDB, CDNs

@say Smooth scale, Cache hit ratio stays high on resize
@say Virtual nodes, Even out hot spots across servers
@say Used everywhere, Redis Cluster, DynamoDB, CDNs

## Quick snippet

@use code

```text
Naive mod N: reshuffles most keys on resize
Hash ring:   moves only ~1/N keys cleanly
```

@say Use a hash ring with virtual nodes so scaling a cluster from 4 to 5 nodes avoids wiping every key.

## The takeaway

@use words

Move minimal keys when adding or removing cache nodes

@say Keep balance shards with consistent hashing simple, repeatable, and verified in CI.
