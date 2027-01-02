---
app: md2video
version: 1
title: Measure Real User Core Web Vitals
format: wide
theme: light
accent: "#17b074"
transition: dip
voice: bm_george
music: none
---

# Measure Real User Core Web Vitals

@use title

Track LCP, INP, and CLS from real mobile browsers

@say Collect lightweight field metrics via web-vitals because fast laptops lie about real phone speed.

## Key points to watch

@use cards

- :database: Field over lab: Lighthouse misses real 4G devices
- :server: Group p75: Google ranks Core Web Vitals at p75
- :network: Route breakdown: Find slowest template immediately

@say Field over lab, Lighthouse misses real 4G devices
@say Group p75, Google ranks Core Web Vitals at p75
@say Route breakdown, Find slowest template immediately

## Practical example

@use code

```ts
import { onLCP, onINP, onCLS } from "web-vitals";
onLCP(sendMetric); onINP(sendMetric); onCLS(sendMetric);
```

@say Track LCP, INP, and CLS from real mobile browsers

## Rollout checklist

@use checklist

- [x] Field over lab verified in staging
- [ ] Group p75 verified in staging
- [ ] Route breakdown verified in staging

@say Confirm field over lab and group p75 before shipping.
