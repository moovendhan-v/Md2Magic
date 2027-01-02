---
app: md2video
version: 1
title: Extend Request Types Safely via Augmentation
format: tall
theme: dark
accent: "#47e1c2"
transition: zoom
voice: af_heart
music: none
---

# Extend Request Types Safely via Augmentation

@use title

Add req.user to Express or Fastify without as any

@say Use module augmentation in a dedicated .d.ts file instead of sprinkling casts across controllers.

## Why it matters

@use cards

- :refresh-cw: Global clarity: One file documents custom properties
- :eye: Zero casts: Removes (req as any).requestId everywhere
- :tag: Keep optional: Honest when middleware hasn't run yet

@say Global clarity, One file documents custom properties
@say Zero casts, Removes (req as any).requestId everywhere
@say Keep optional, Honest when middleware hasn't run yet

## Quick snippet

@use code

```ts
declare global {
  namespace Express {
    interface Request { requestId?: string }
  }
}
```

@say Use module augmentation in a dedicated .d.ts file instead of sprinkling casts across controllers.

## The takeaway

@use words

Add req.user to Express or Fastify without as any

@say Keep extend request types safely via augmentation simple, repeatable, and verified in CI.
