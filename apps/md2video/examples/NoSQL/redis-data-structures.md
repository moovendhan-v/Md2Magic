---
app: md2video
version: 1
title: Pick the Right Redis Data Type
format: square
theme: light
accent: "#9a7918"
transition: slide
voice: bm_george
music: none
---

# Pick the Right Redis Data Type

@use title

Use Hashes, Sets, Sorted Sets, and Streams intentionally

@say Go beyond plain GET/SET strings to cut memory usage and simplify atomic operations in Redis.

## Practical example

@use terminal

```console
> ZADD leaderboard 1420 "player:7"
> ZREVRANGE leaderboard 0 9 WITHSCORES
```

@say Use Hashes, Sets, Sorted Sets, and Streams intentionally

## Step by step

@use steps

1. Hash: Baseline current behavior first.
2. Set: Make the smallest safe change.
3. Sorted Set: Monitor after rollout.

@say Start by checking hash.
@say Apply set carefully.
@say Finish with sorted set and watch metrics.

## Remember this

@use cards

- :check: Hash: Store user objects compactly by field
- :circle-check: Set: Unique membership and fast intersections
- :layers: Sorted Set: Leaderboards, rate logs, and delayed queues

@say Hash, Store user objects compactly by field
@say Set, Unique membership and fast intersections
@say Sorted Set, Leaderboards, rate logs, and delayed queues
