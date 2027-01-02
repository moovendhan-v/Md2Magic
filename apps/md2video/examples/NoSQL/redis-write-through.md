---
app: md2video
version: 1
title: Write-Through vs Write-Behind Cache
format: wide
theme: light
accent: "#9aa423"
transition: dip
voice: bm_george
music: none
---

# Write-Through vs Write-Behind Cache

@use title

Choose how writes keep Redis and Postgres aligned

@say Understand latency and durability trade-offs between cache-aside, write-through, and write-behind.

## Key points to watch

@use cards

- :database: Cache-aside: Best general default for reads
- :server: Write-through: Keeps hot reads warm immediately
- :network: Write-behind: Fast writes, risks data loss on crash

@say Cache-aside, Best general default for reads
@say Write-through, Keeps hot reads warm immediately
@say Write-behind, Fast writes, risks data loss on crash

## Practical example

@use code

```text
Cache-aside:   read loads cache
Write-through: write hits cache + DB sync
Write-behind:  write hits cache, DB async
```

@say Choose how writes keep Redis and Postgres aligned

## Rollout checklist

@use checklist

- [x] Cache-aside verified in staging
- [ ] Write-through verified in staging
- [ ] Write-behind verified in staging

@say Confirm cache-aside and write-through before shipping.
