---
app: md2video
version: 1
title: Atomic Redis Counters with Lua
format: square
theme: dark
accent: "#2aa3ea"
transition: slide
voice: am_michael
music: none
---

# Atomic Redis Counters with Lua

@use title

Eliminate race conditions in sliding checks and quotas

@say Bundle multi-step check-and-increment logic in Lua so Redis executes it atomically.

## Practical example

@use code

```lua
local cur = redis.call("INCR", KEYS[1])
if cur == 1 then redis.call("EXPIRE", KEYS[1], ARGV[1]) end
return cur
```

@say Eliminate race conditions in sliding checks and quotas

## Step by step

@use steps

1. Zero race: Baseline current behavior first.
2. Single hop: Make the smallest safe change.
3. Keep fast: Monitor after rollout.

@say Start by checking zero race.
@say Apply single hop carefully.
@say Finish with keep fast and watch metrics.

## Remember this

@use cards

- :server: Zero race: Prevents keys stuck without TTL
- :network: Single hop: One round trip instead of two
- :save: Keep fast: Never run slow loops inside Lua

@say Zero race, Prevents keys stuck without TTL
@say Single hop, One round trip instead of two
@say Keep fast, Never run slow loops inside Lua
