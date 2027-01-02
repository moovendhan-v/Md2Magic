---
app: md2image
version: 1
title: Latency Numbers Every Developer Should Feel
sizes: story, instagram
theme: light
accent: "#bcba20"
background: grid
font: clean
---

# Latency Numbers Every Developer Should **Feel**

@use title
@label SystemDesign

Understand the massive gap between RAM, SSD, network, and region hops

## Step by step

@use steps
@background plain

1. Kill round trips: Batch queries & keep app beside DB
2. Edge static: Cache close to users globally via CDN
3. Avoid chatty: One bulk call beats 50 tiny RPCs

## At a glance

@use code

```text
Memory read:      nanoseconds (tiny)
Redis same-AZ:    sub-millisecond to ~1ms
DB indexed read:  few milliseconds
Cross-region RTT: tens to hundreds of ms
```

## Quick check

@use checklist
@background plain

- [x] Kill round trips checked
- [ ] Edge static checked
- [ ] Avoid chatty checked

## Keep it **simple**

@use punch

```caption
Keep rough order-of-magnitude instincts so you spot chatty N+1 and cross-region bugs instantly.

Understand the massive gap between RAM, SSD, network, and region hops

#latencynumbers #systemdesign #rtt
```
