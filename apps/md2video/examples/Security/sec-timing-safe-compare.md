---
app: md2video
version: 1
title: Use Constant-Time Secret Checks
format: tall
theme: dark
accent: "#40e79b"
transition: fade
voice: am_michael
music: none
---

# Use Constant-Time Secret Checks

@use title

Block timing side-channels on token and HMAC comparisons

@say Replace === with crypto.timingSafeEqual whenever comparing secrets, signatures, or reset codes.

## Why it matters

@use cards

- :refresh-cw: Check length: timingSafeEqual throws on mismatch
- :eye: Hash first: Compare SHA-256 digests of equal length
- :tag: Use everywhere: API keys, webhooks, and magic links

@say Check length, timingSafeEqual throws on mismatch
@say Hash first, Compare SHA-256 digests of equal length
@say Use everywhere, API keys, webhooks, and magic links

## Quick snippet

@use code

```ts
const ok = a.length === b.length &&
  crypto.timingSafeEqual(a, b);
```

@say Replace === with crypto.timingSafeEqual whenever comparing secrets, signatures, or reset codes.

## The takeaway

@use words

Block timing side-channels on token and HMAC comparisons

@say Keep use constant-time secret checks simple, repeatable, and verified in CI.
