---
app: md2video
version: 1
title: Design Safe MFA Recovery Codes
format: square
theme: light
accent: "#1e45be"
transition: slide
voice: bm_george
music: none
---

# Design Safe MFA Recovery Codes

@use title

Hash backup codes and mark each single-use atomically

@say Generate high-entropy recovery codes, store only hashes, and invalidate immediately on use.

## Practical example

@use code

```ts
// Return 10 one-time codes once; store SHA-256 hashes only
```

@say Hash backup codes and mark each single-use atomically

## Step by step

@use steps

1. Single use: Baseline current behavior first.
2. Show once: Make the smallest safe change.
3. Re-auth required: Monitor after rollout.

@say Start by checking single use.
@say Apply show once carefully.
@say Finish with re-auth required and watch metrics.

## Remember this

@use cards

- :layers: Single use: Mark usedAt in DB transaction
- :gauge: Show once: Prompt users to save in password manager
- :clock: Re-auth required: Ask password before regenerating

@say Single use, Mark usedAt in DB transaction
@say Show once, Prompt users to save in password manager
@say Re-auth required, Ask password before regenerating
