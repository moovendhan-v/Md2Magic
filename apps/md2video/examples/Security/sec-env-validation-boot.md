---
app: md2video
version: 1
title: Fail Fast on Missing Security Secrets
format: wide
theme: light
accent: "#10ad45"
transition: wipe
voice: bf_emma
music: none
---

# Fail Fast on Missing Security Secrets

@use title

Validate JWT secrets and DB URLs before accepting traffic

@say Check required secrets and minimum lengths at process boot so insecure defaults never slip live.

## Key points to watch

@use cards

- :clock: No fallback string: Never write || 'dev-secret'
- :refresh-cw: Crash early: Orchestrator halts bad deploy instantly
- :eye: Keep typed: Validate full env object with Zod

@say No fallback string, Never write || 'dev-secret'
@say Crash early, Orchestrator halts bad deploy instantly
@say Keep typed, Validate full env object with Zod

## Practical example

@use code

```ts
if (!env.JWT_SECRET || env.JWT_SECRET.length < 32) {
  throw new Error("JWT_SECRET must be at least 32 chars");
}
```

@say Validate JWT secrets and DB URLs before accepting traffic

## Rollout checklist

@use checklist

- [x] No fallback string verified in staging
- [ ] Crash early verified in staging
- [ ] Keep typed verified in staging

@say Confirm no fallback string and crash early before shipping.
