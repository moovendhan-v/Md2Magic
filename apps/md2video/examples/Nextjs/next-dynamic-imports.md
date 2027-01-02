---
app: md2video
version: 1
title: Keep Heavy Editors Out of Initial Load
format: wide
theme: dark
accent: "#bb4ee4"
transition: sheet
voice: am_michael
music: none
---

# Keep Heavy Editors Out of Initial Load

@use title

Lazy-load charts and rich editors with next/dynamic

@say Load browser-only heavy components with ssr: false inside client boundaries for smaller initial JS.

## Key points to watch

@use cards

- :gauge: Faster FCP: Cuts main bundle for non-chart pages
- :clock: Avoid SSR crash: Great for Canvas/WebGL libraries
- :refresh-cw: Skeleton state: Pass loading component to prevent jump

@say Faster FCP, Cuts main bundle for non-chart pages
@say Avoid SSR crash, Great for Canvas/WebGL libraries
@say Skeleton state, Pass loading component to prevent jump

## Practical example

@use code

```tsx
const Chart = dynamic(() => import("./Chart"), { ssr: false });
```

@say Lazy-load charts and rich editors with next/dynamic

## Rollout checklist

@use checklist

- [x] Faster FCP verified in staging
- [ ] Avoid SSR crash verified in staging
- [ ] Skeleton state verified in staging

@say Confirm faster fcp and avoid ssr crash before shipping.
