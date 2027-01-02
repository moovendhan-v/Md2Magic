---
app: md2video
version: 1
title: Coordinate Loading with Suspense
format: tall
theme: light
accent: "#80d016"
transition: fade
voice: bm_george
music: none
---

# Coordinate Loading with Suspense

@use title

Eliminate jittery stacked spinners across dashboard cards

@say Place Suspense boundaries around independent panels so fast data renders while slow panels stream.

## Why it matters

@use cards

- :eye: Skeleton match: Reserve height to prevent layout shift
- :tag: Granular bounds: Do not hide entire page for one widget
- :database: Pair ErrorBoundary: Catch failed fetches cleanly

@say Skeleton match, Reserve height to prevent layout shift
@say Granular bounds, Do not hide entire page for one widget
@say Pair ErrorBoundary, Catch failed fetches cleanly

## Quick snippet

@use code

```tsx
<Suspense fallback={<ChartSkeleton />}>
  <SalesChart />
</Suspense>
```

@say Place Suspense boundaries around independent panels so fast data renders while slow panels stream.

## The takeaway

@use words

Eliminate jittery stacked spinners across dashboard cards

@say Keep coordinate loading with suspense simple, repeatable, and verified in CI.
