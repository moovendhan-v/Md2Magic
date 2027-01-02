---
app: md2video
version: 1
title: Fix Largest Contentful Paint with next/image
format: tall
theme: dark
accent: "#e03e5d"
transition: zoom
voice: af_heart
music: none
---

# Fix Largest Contentful Paint with next/image

@use title

Preload hero images and prevent layout shifts cleanly

@say Set width, height, and priority on above-the-fold hero images while lazy-loading everything below.

## Why it matters

@use cards

- :tag: Zero CLS: Explicit dimensions reserve layout space
- :database: Auto WebP/AVIF: Smaller bytes on supported browsers
- :server: One priority: Mark only the true LCP image

@say Zero CLS, Explicit dimensions reserve layout space
@say Auto WebP/AVIF, Smaller bytes on supported browsers
@say One priority, Mark only the true LCP image

## Quick snippet

@use code

```tsx
<Image src="/hero.webp" alt="Dashboard" width={1200} height={630} priority />
```

@say Set width, height, and priority on above-the-fold hero images while lazy-loading everything below.

## The takeaway

@use words

Preload hero images and prevent layout shifts cleanly

@say Keep fix largest contentful paint with next/image simple, repeatable, and verified in CI.
