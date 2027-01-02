---
app: md2image
version: 1
title: Five Things You Should Never Cache
sizes: story, instagram
theme: dark
accent: "#31d83f"
background: paper
font: mono
---

# Five Things You Should Never **Cache**

@use title
@label NoSQL

Keep auth, fast PK lookups, and rare reads out of Redis

## Step by step

@use steps
@background plain

1. Measure first: Fix missing SQL index before adding Redis
2. Keep simple: Zero cache means zero stale bugs
3. Cache smart: Read-heavy, expensive, slow-changing

## At a glance

@use code

```text
1. Fast single-row PK lookups already < 2ms
2. Rapidly changing exact inventory/balances
3. Highly personalized one-off queries
4. Unbounded raw blobs
5. Anything failing safe checks if stale
```

## Quick check

@use checklist
@background plain

- [x] Measure first checked
- [ ] Keep simple checked
- [ ] Cache smart checked

## Keep it **simple**

@use punch

```caption
Caching adds invalidation bugs — only add it where measured read load justifies complexity.

Keep auth, fast PK lookups, and rare reads out of Redis

#whatnottocache #redis #architecture
```
