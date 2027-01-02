---
app: md2image
version: 1
title: Core Web Vitals Targets on One Card
sizes: github, blog
theme: light
accent: "#b724a0"
background: grid
font: clean
---

# Core Web Vitals Targets on One **Card**

@use title
@label Frontend

Aim for fast LCP, responsive INP, and rock-steady CLS

## Key takeaways

@use cards
@background plain

- :activity: Measure real: Use RUM web-vitals, not just desktop lab
- :check: Fix LCP: Preload hero, cut TTFB, shrink image bytes
- :circle-check: Fix CLS: Set width/height or aspect-ratio everywhere

## Quick reference

@use code

```text
LCP (loading):       <= 2.5s
INP (interactivity): <= 200ms
CLS (stability):     <= 0.1
```

## Action checklist

@use checklist
@background plain

- [x] Measure real checked
- [ ] Fix LCP checked
- [ ] Fix CLS checked

## Save this **Frontend** note

@use title
@background field

Aim for fast LCP, responsive INP, and rock-steady CLS

@button Bookmark for later

```caption
Memorize Google's exact 'Good' thresholds measured at p75 on real mobile devices.

Aim for fast LCP, responsive INP, and rock-steady CLS

#corewebvitals #lcpinpcls #seo
```
