---
app: md2video
version: 1
title: Cache Missing Lookups Briefly
format: square
theme: light
accent: "#18cd72"
transition: cut
voice: bf_emma
music: none
---

# Cache Missing Lookups Briefly

@use title

Stop repeated queries for nonexistent IDs from hitting DB

@say Store a short-TTL sentinel for not-found records to protect your database from brute-force misses.

## Practical example

@use code

```ts
if (!row) {
  await redis.set(key, "__NULL__", { EX: 30 });
  return null;
}
```

@say Stop repeated queries for nonexistent IDs from hitting DB

## Step by step

@use steps

1. Cache penetration: Baseline current behavior first.
2. Short TTL: Make the smallest safe change.
3. Invalidation: Monitor after rollout.

@say Start by checking cache penetration.
@say Apply short ttl carefully.
@say Finish with invalidation and watch metrics.

## Remember this

@use cards

- :eye: Cache penetration: Random missing IDs bypass cache
- :tag: Short TTL: Expire miss markers quickly (15-60s)
- :database: Invalidation: Delete sentinel when record is created

@say Cache penetration, Random missing IDs bypass cache
@say Short TTL, Expire miss markers quickly (15-60s)
@say Invalidation, Delete sentinel when record is created
