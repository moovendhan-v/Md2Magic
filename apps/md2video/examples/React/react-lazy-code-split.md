---
app: md2video
version: 1
title: Shrink Initial JS with React.lazy
format: wide
theme: dark
accent: "#e61985"
transition: sheet
voice: af_heart
music: none
---

# Shrink Initial JS with React.lazy

@use title

Split heavy chart, editor, and admin routes on demand

@say Lazy-load rarely visited views so initial page load stays fast on slow mobile networks.

## Key points to watch

@use cards

- :activity: Smaller bundle: Users skip code they never open
- :check: Wrap Suspense: Show lightweight fallback while loading
- :circle-check: Measure first: Run bundle analyzer to pick real wins

@say Smaller bundle, Users skip code they never open
@say Wrap Suspense, Show lightweight fallback while loading
@say Measure first, Run bundle analyzer to pick real wins

## Practical example

@use code

```tsx
const Admin = lazy(() => import("./AdminPage"));
```

@say Split heavy chart, editor, and admin routes on demand

## Rollout checklist

@use checklist

- [x] Smaller bundle verified in staging
- [ ] Wrap Suspense verified in staging
- [ ] Measure first verified in staging

@say Confirm smaller bundle and wrap suspense before shipping.
