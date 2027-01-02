---
app: md2video
version: 1
title: Instant Route Feedback with loading.tsx
format: wide
theme: light
accent: "#23a430"
transition: sheet
voice: bm_george
music: none
---

# Instant Route Feedback with loading.tsx

@use title

Stream App Router pages before slow queries finish

@say Add loading.tsx skeletons and Suspense boundaries so navigation feels immediate.

## Key points to watch

@use cards

- :database: No frozen click: Route transitions start immediately
- :server: Nested layouts: Shared nav stays interactive
- :network: Pair error.tsx: Recover gracefully on failed fetches

@say No frozen click, Route transitions start immediately
@say Nested layouts, Shared nav stays interactive
@say Pair error.tsx, Recover gracefully on failed fetches

## Practical example

@use code

```tsx
export default function Loading() {
  return <div className="animate-pulse h-48 rounded-xl bg-muted" />;
}
```

@say Stream App Router pages before slow queries finish

## Rollout checklist

@use checklist

- [x] No frozen click verified in staging
- [ ] Nested layouts verified in staging
- [ ] Pair error.tsx verified in staging

@say Confirm no frozen click and nested layouts before shipping.
