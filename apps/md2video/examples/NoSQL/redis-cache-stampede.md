---
app: md2video
version: 1
title: Prevent Cache Stampede on Expiry
format: wide
theme: dark
accent: "#d66c51"
transition: sheet
voice: am_michael
music: none
---

# Prevent Cache Stampede on Expiry

@use title

Coalesce concurrent misses with single-flight locking

@say Stop hundreds of simultaneous requests from hammering Postgres the second a hot cache key expires.

## Key points to watch

@use cards

- :refresh-cw: Thundering herd: Many misses hit DB together
- :eye: Single flight: One request loads, others share
- :tag: Stale-while-revalidate: Serve old value while refreshing

@say Thundering herd, Many misses hit DB together
@say Single flight, One request loads, others share
@say Stale-while-revalidate, Serve old value while refreshing

## Practical example

@use code

```ts
const pending = inflight.get(key) ?? loadAndStore(key);
inflight.set(key, pending);
try { return await pending; } finally { inflight.delete(key); }
```

@say Coalesce concurrent misses with single-flight locking

## Rollout checklist

@use checklist

- [x] Thundering herd verified in staging
- [ ] Single flight verified in staging
- [ ] Stale-while-revalidate verified in staging

@say Confirm thundering herd and single flight before shipping.
