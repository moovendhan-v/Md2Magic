---
app: md2video
version: 1
title: Stay Alive Under 10x Spikes with Load Shedding
format: wide
theme: dark
accent: "#d9d73a"
transition: sheet
voice: af_heart
music: none
---

# Stay Alive Under 10x Spikes with Load Shedding

@use title

Drop low-priority traffic so core APIs stay responsive

@say Reject optional recommendations or exports first while keeping checkout and login healthy.

## Key points to watch

@use cards

- :server: Better partial: Serving 80% beats crashing 100%
- :network: Return 503 fast: Include Retry-After header
- :save: Test overload: Verify recovery once spike passes

@say Better partial, Serving 80% beats crashing 100%
@say Return 503 fast, Include Retry-After header
@say Test overload, Verify recovery once spike passes

## Practical example

@use code

```text
Priority 1: Auth & Checkout (protect always)
Priority 2: Core reads
Priority 3: Analytics & recommendations (shed first)
```

@say Drop low-priority traffic so core APIs stay responsive

## Rollout checklist

@use checklist

- [x] Better partial verified in staging
- [ ] Return 503 fast verified in staging
- [ ] Test overload verified in staging

@say Confirm better partial and return 503 fast before shipping.
