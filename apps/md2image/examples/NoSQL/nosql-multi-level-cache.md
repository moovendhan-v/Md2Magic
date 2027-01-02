---
app: md2image
version: 1
title: Combine L1 In-Memory + L2 Redis Caching
sizes: github, blog
theme: light
accent: "#5210c1"
background: gradient
font: narrow
---

# Combine L1 In-Memory + L2 Redis **Caching**

@use title
@label NoSQL

Cut network hops on ultra-hot read-only configuration

## Key takeaways

@use cards
@background plain

- :server: Tiny L1 TTL: Keeps skew tiny across instances
- :network: Cap L1 size: Prevent unbounded Node heap growth
- :save: Great for: Config, plans, public metadata, flags

## Quick reference

@use code

```text
Request -> L1 local Map (5s TTL) -> L2 Redis (60s) -> DB
```

## Action checklist

@use checklist
@background plain

- [x] Tiny L1 TTL checked
- [ ] Cap L1 size checked
- [ ] Great for checked

## Save this **NoSQL** note

@use title
@background field

Cut network hops on ultra-hot read-only configuration

@button Bookmark for later

```caption
Layer a tiny short-TTL local Map in front of Redis so feature flags answer in nanoseconds.

Cut network hops on ultra-hot read-only configuration

#l1l2cache #inmemoryredis
```
