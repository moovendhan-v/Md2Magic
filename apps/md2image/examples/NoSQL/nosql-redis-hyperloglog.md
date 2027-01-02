---
app: md2image
version: 1
title: Count Millions of Unique Visitors in 12KB
sizes: github, blog
theme: light
accent: "#a62196"
background: dots
font: clean
---

# Count Millions of Unique Visitors in **12KB**

@use title
@label NoSQL

Estimate distinct counts cheaply with Redis HyperLogLog

## Key takeaways

@use cards
@background plain

- :refresh-cw: Tiny RAM: ~12 KB holds millions of distinct IDs
- :eye: ~0.8% error: Great for dashboards, never for billing
- :tag: Merge easy: Combine daily keys with PFMERGE

## Quick reference

@use terminal

```console
> PFADD uv:2026-11-01 user_42 user_99
> PFCOUNT uv:2026-11-01
```

## Action checklist

@use checklist
@background plain

- [x] Tiny RAM checked
- [ ] ~0.8% error checked
- [ ] Merge easy checked

## Save this **NoSQL** note

@use title
@background field

Estimate distinct counts cheaply with Redis HyperLogLog

@button Bookmark for later

```caption
Track unique daily visitors or searches in tiny fixed memory instead of giant Sets.

Estimate distinct counts cheaply with Redis HyperLogLog

#hyperloglog #pfadd #redisuniquecount
```
