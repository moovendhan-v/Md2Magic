---
app: md2video
version: 1
title: Split Fast & Slow React Contexts
format: wide
theme: dark
accent: "#2cce27"
transition: wipe
voice: af_heart
music: none
---

# Split Fast & Slow React Contexts

@use title

Prevent theme or auth updates from re-rendering everything

@say Separate frequently changing state from stable dispatch functions into distinct contexts.

## Key points to watch

@use cards

- :circle-check: Fewer renders: Buttons calling dispatch skip state churn
- :layers: Narrow scope: Place providers as close to consumers as possible
- :gauge: Server state: Use TanStack Query instead of Context

@say Fewer renders, Buttons calling dispatch skip state churn
@say Narrow scope, Place providers as close to consumers as possible
@say Server state, Use TanStack Query instead of Context

## Practical example

@use code

```tsx
// Put user actions in AuthDispatchContext
// Put current state in AuthStateContext
```

@say Prevent theme or auth updates from re-rendering everything

## Rollout checklist

@use checklist

- [x] Fewer renders verified in staging
- [ ] Narrow scope verified in staging
- [ ] Server state verified in staging

@say Confirm fewer renders and narrow scope before shipping.
