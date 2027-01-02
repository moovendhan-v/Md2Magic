---
app: md2image
version: 1
title: Quick Resource Check with kubectl top
sizes: carousel
theme: light
accent: "#808d1c"
background: glow
font: clean
---

# Quick Resource Check with kubectl **top**

@use title
@label Kubernetes

Spot runaway memory or starved CPU pods in one second

## Key takeaways

@use cards
@background plain

- :tag: Instant snapshot: Compare live draw vs configured requests
- :database: Metrics server: Requires cluster metrics-server add-on
- :server: Pair Grafana: Inspect trends over time, not one blip

## Quick reference

@use terminal

```console
$ kubectl top pods --sort-by=memory -A | head -n 15
```

## Action checklist

@use checklist
@background plain

- [x] Instant snapshot checked
- [ ] Metrics server checked
- [ ] Pair Grafana checked

## Save this **Kubernetes** note

@use title
@background field

Spot runaway memory or starved CPU pods in one second

@button Bookmark for later

```caption
Use kubectl top pods and nodes sorted by memory before guessing why nodes throttle.

Spot runaway memory or starved CPU pods in one second

#kubectltop #sortbymemory #kubernetes
```
