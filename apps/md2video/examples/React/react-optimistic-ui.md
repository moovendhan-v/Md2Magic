---
app: md2video
version: 1
title: Make Actions Feel Instant with useOptimistic
format: square
theme: dark
accent: "#4be7af"
transition: slide
voice: af_heart
music: none
---

# Make Actions Feel Instant with useOptimistic

@use title

Update likes and toggles immediately while requests finish

@say Show the expected state right away and roll back automatically if the server rejects it.

## Practical example

@use code

```tsx
const [optimistic, add] = useOptimistic(items, (cur, next) => [...cur, next]);
```

@say Update likes and toggles immediately while requests finish

## Step by step

@use steps

1. Snappy UX: Baseline current behavior first.
2. Error rollback: Make the smallest safe change.
3. Idempotent API: Monitor after rollout.

@say Start by checking snappy ux.
@say Apply error rollback carefully.
@say Finish with idempotent api and watch metrics.

## Remember this

@use cards

- :gauge: Snappy UX: Zero wait for routine interactions
- :clock: Error rollback: Always revert cleanly on failure
- :refresh-cw: Idempotent API: Keep backend safe on quick retries

@say Snappy UX, Zero wait for routine interactions
@say Error rollback, Always revert cleanly on failure
@say Idempotent API, Keep backend safe on quick retries
