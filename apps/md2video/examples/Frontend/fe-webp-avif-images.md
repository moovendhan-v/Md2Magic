---
app: md2video
version: 1
title: Shrink Page Weight with WebP and AVIF
format: square
theme: dark
accent: "#d53fbd"
transition: cut
voice: af_heart
music: none
---

# Shrink Page Weight with WebP and AVIF

@use title

Cut image bytes dramatically without hurting visual quality

@say Export hero photos as WebP or AVIF with sensible max widths instead of raw 4MB camera PNGs.

## Practical example

@use code

```html
<picture>
  <source srcset="/hero.avif" type="image/avif">
  <img src="/hero.webp" alt="Product" width="1200" height="630">
</picture>
```

@say Cut image bytes dramatically without hurting visual quality

## Step by step

@use steps

1. Smaller transfers: Baseline current behavior first.
2. Right dimensions: Make the smallest safe change.
3. Keep PNG/SVG: Monitor after rollout.

@say Start by checking smaller transfers.
@say Apply right dimensions carefully.
@say Finish with keep png/svg and watch metrics.

## Remember this

@use cards

- :server: Smaller transfers: Huge mobile LCP improvement
- :network: Right dimensions: Never ship 4000px photo for 300px card
- :save: Keep PNG/SVG: Use vector SVG for icons and logos

@say Smaller transfers, Huge mobile LCP improvement
@say Right dimensions, Never ship 4000px photo for 300px card
@say Keep PNG/SVG, Use vector SVG for icons and logos
