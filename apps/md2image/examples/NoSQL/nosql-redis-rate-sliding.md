---
app: md2image
version: 1
title: Sliding Window Rate Limit with Sorted Sets
sizes: carousel, slide
theme: dark
accent: "#9bec27"
background: grid
font: mono
---

# Sliding Window Rate Limit with Sorted **Sets**

@use title
@label NoSQL

Eliminate fixed-window boundary spikes accurately in Redis

## Copy-paste pattern

@use code
@background plain

```text
1. ZREMRANGEBYSCORE key 0 (now - window)
2. ZCARD key < limit?
3. ZADD key now requestId + EXPIRE
```

## Three things to remember

@use cards

- :eye: Smooth limit: No double burst at minute boundaries
- :tag: Wrap in Lua: Execute all steps atomically
- :database: Watch RAM: Best for strict lower-limit endpoints

## Before you ship

@use checklist
@background plain

- [x] Smooth limit checked
- [ ] Wrap in Lua checked
- [ ] Watch RAM checked

## Save this **NoSQL** note

@use title
@background field

Eliminate fixed-window boundary spikes accurately in Redis

@button Bookmark for later

```caption
Track per-request timestamps in a ZSET, prune old entries, and check ZCARD atomically.

Eliminate fixed-window boundary spikes accurately in Redis

#slidingwindow #rediszset #ratelimit
```
