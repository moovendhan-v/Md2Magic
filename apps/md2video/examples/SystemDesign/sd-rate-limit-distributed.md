---
app: md2video
version: 1
title: Distributed Rate Limiting with Redis
format: tall
theme: light
accent: "#8119ae"
transition: zoom
voice: bf_emma
music: none
---

# Distributed Rate Limiting with Redis

@use title

Share accurate quotas across all API server instances

@say Keep rate limit counters in Redis rather than local RAM so horizontal scaling never multiplies quotas.

## Why it matters

@use cards

- :database: Lua atomic: Avoid check-then-increment race
- :server: Fail mode: Decide fail-open vs fail-closed per route
- :network: Edge first: Block giant floods at CDN/WAF before Redis

@say Lua atomic, Avoid check-then-increment race
@say Fail mode, Decide fail-open vs fail-closed per route
@say Edge first, Block giant floods at CDN/WAF before Redis

## Quick snippet

@use code

```text
Local RAM limit x 10 pods = 10x intended limit!
Shared Redis limit        = exact global quota
```

@say Keep rate limit counters in Redis rather than local RAM so horizontal scaling never multiplies quotas.

## The takeaway

@use words

Share accurate quotas across all API server instances

@say Keep distributed rate limiting with redis simple, repeatable, and verified in CI.
