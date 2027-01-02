---
app: md2video
version: 1
title: Speed Up Page Loads with preload & defer
format: wide
theme: light
accent: "#a5b526"
transition: dip
voice: bm_george
music: none
---

# Speed Up Page Loads with preload & defer

@use title

Prioritize LCP hero media and unblock HTML parsing

@say Load critical LCP assets eagerly with fetchpriority=high and keep non-essential scripts deferred.

## Key points to watch

@use cards

- :layers: Faster paint: Browser fetches hero immediately
- :gauge: Non-blocking: Deferred scripts wait for DOM parse
- :clock: Avoid overuse: Preload only 1-2 truly critical assets

@say Faster paint, Browser fetches hero immediately
@say Non-blocking, Deferred scripts wait for DOM parse
@say Avoid overuse, Preload only 1-2 truly critical assets

## Practical example

@use code

```html
<link rel="preload" as="image" href="/hero.webp" fetchpriority="high">
<script src="/analytics.js" defer></script>
```

@say Prioritize LCP hero media and unblock HTML parsing

## Rollout checklist

@use checklist

- [x] Faster paint verified in staging
- [ ] Non-blocking verified in staging
- [ ] Avoid overuse verified in staging

@say Confirm faster paint and non-blocking before shipping.
