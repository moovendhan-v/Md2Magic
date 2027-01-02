---
app: md2image
version: 1
title: Simple Back-of-the-Envelope Scale Sanity Check
sizes: instagram, linkedin
theme: dark
accent: "#dc38d7"
background: grid
font: bold
---

# Simple Back-of-the-Envelope Scale Sanity **Check**

@use title
@label SystemDesign

Estimate RPS, storage, and bandwidth in three clean lines

## Key takeaways

@use cards
@background plain

- :eye: Sanity check: 1M req/day ≈ ~12 avg RPS (modest!)
- :tag: Avoid overbuild: Most apps need boring monoliths first
- :database: Plan peaks: Size limits for launches & burst windows

## Quick reference

@use code

```text
Daily reqs / 86,400 ≈ average RPS
Peak RPS ≈ 3x to 10x average RPS
Monthly storage = records × avg bytes × 30
```

## Action checklist

@use checklist
@background plain

- [x] Sanity check checked
- [ ] Avoid overbuild checked
- [ ] Plan peaks checked

## Save this **SystemDesign** note

@use title
@background field

Estimate RPS, storage, and bandwidth in three clean lines

@button Bookmark for later

```caption
Skip false precision — round to powers of ten to spot obvious bottlenecks early.

Estimate RPS, storage, and bandwidth in three clean lines

#backoftheenvelope #rpsmath
```
