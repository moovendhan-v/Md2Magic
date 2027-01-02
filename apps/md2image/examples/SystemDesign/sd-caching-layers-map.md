---
app: md2image
version: 1
title: Where Caching Lives Across a Web Stack
sizes: linkedin, x
theme: light
accent: "#17b088"
background: dots
font: narrow
---

# Where Caching Lives Across a Web **Stack**

@use title
@label SystemDesign

Browser, CDN, API Gateway, Redis, and DB buffer pool

## Step by step

@use steps
@background plain

1. Fastest hit: Closest layer to user saves every hop
2. Private careful: Never cache user-specific data on CDN
3. Invalidate clearly: Pick TTL matching real staleness tolerance

## At a glance

@use code

```text
1. Browser (Cache-Control max-age)
2. CDN Edge (CloudFront s-maxage)
3. App L1/L2 (Memory / Redis)
4. DB Buffer Pool (Postgres shared_buffers)
```

## Quick check

@use checklist
@background plain

- [x] Fastest hit checked
- [ ] Private careful checked
- [ ] Invalidate clearly checked

## Keep it **simple**

@use punch

```caption
Layer simple cache headers from the edge inward before adding complex application caching.

Browser, CDN, API Gateway, Redis, and DB buffer pool

#cachinglayers #cdn #redis #browser
```
