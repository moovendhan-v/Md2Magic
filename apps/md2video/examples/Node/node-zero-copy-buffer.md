---
app: md2video
version: 1
title: Avoid Unnecessary Buffer Copies
format: wide
theme: dark
accent: "#d26141"
transition: sheet
voice: am_michael
music: none
---

# Avoid Unnecessary Buffer Copies

@use title

Slice buffers safely without duplicating megabytes

@say Use Buffer.subarray() for views and validate encoding explicitly when converting to strings.

## Key points to watch

@use cards

- :server: Fast views: Zero extra heap allocation for reads
- :network: Mutate aware: Subarray shares underlying memory
- :save: Validate length: Prevent out-of-bounds reads cleanly

@say Fast views, Zero extra heap allocation for reads
@say Mutate aware, Subarray shares underlying memory
@say Validate length, Prevent out-of-bounds reads cleanly

## Practical example

@use code

```ts
const header = buf.subarray(0, 16);
```

@say Slice buffers safely without duplicating megabytes

## Rollout checklist

@use checklist

- [x] Fast views verified in staging
- [ ] Mutate aware verified in staging
- [ ] Validate length verified in staging

@say Confirm fast views and mutate aware before shipping.
