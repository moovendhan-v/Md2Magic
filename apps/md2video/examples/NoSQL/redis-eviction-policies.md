---
app: md2video
version: 1
title: Redis maxmemory Eviction Policies
format: tall
theme: dark
accent: "#2ac6cb"
transition: push
voice: am_michael
music: none
---

# Redis maxmemory Eviction Policies

@use title

Pick allkeys-lru vs noeviction before memory fills

@say Configure explicit eviction rules so Redis never crashes writes or drops critical queue keys.

## Why it matters

@use cards

- :circle-check: Separate instances: Never mix caches and queues
- :layers: Monitor usage: Alert at 75% maxmemory
- :gauge: Fail safe: App falls back when cache evicts

@say Separate instances, Never mix caches and queues
@say Monitor usage, Alert at 75% maxmemory
@say Fail safe, App falls back when cache evicts

## Quick snippet

@use code

```text
allkeys-lru   -> pure caches
volatile-ttl  -> mixed expiring keys
noeviction    -> queues and locks
```

@say Configure explicit eviction rules so Redis never crashes writes or drops critical queue keys.

## The takeaway

@use words

Pick allkeys-lru vs noeviction before memory fills

@say Keep redis maxmemory eviction policies simple, repeatable, and verified in CI.
