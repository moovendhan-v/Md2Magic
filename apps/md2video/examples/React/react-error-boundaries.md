---
app: md2video
version: 1
title: Isolate Crashes with Error Boundaries
format: square
theme: light
accent: "#4210cb"
transition: circle
voice: bm_george
music: none
---

# Isolate Crashes with Error Boundaries

@use title

Show a friendly fallback instead of a blank white screen

@say Wrap major route sections and widgets in Error Boundaries so one error never breaks the whole app.

## Practical example

@use code

```tsx
<ErrorBoundary fallback={<PanelError />}>
  <RevenueChart />
</ErrorBoundary>
```

@say Show a friendly fallback instead of a blank white screen

## Step by step

@use steps

1. Report errors: Baseline current behavior first.
2. Reset action: Make the smallest safe change.
3. Async note: Monitor after rollout.

@say Start by checking report errors.
@say Apply reset action carefully.
@say Finish with async note and watch metrics.

## Remember this

@use cards

- :layers: Report errors: Send componentStack to Sentry
- :gauge: Reset action: Provide a Try again button
- :clock: Async note: Boundaries catch render errors, not event handlers

@say Report errors, Send componentStack to Sentry
@say Reset action, Provide a Try again button
@say Async note, Boundaries catch render errors, not event handlers
