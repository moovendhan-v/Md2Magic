---
app: md2video
version: 1
title: Never Leak Secrets via NEXT_PUBLIC_
format: tall
theme: light
accent: "#15c662"
transition: zoom
voice: bm_george
music: none
---

# Never Leak Secrets via NEXT_PUBLIC_

@use title

Understand which env variables ship to the browser bundle

@say Only prefix genuinely public values with NEXT_PUBLIC_; keep API keys strictly server-only.

## Why it matters

@use cards

- :layers: Inlined at build: Visible to anyone inspecting JS
- :gauge: Use server-only: Import 'server-only' in DB modules
- :clock: Check CI: Scan build output for secret patterns

@say Inlined at build, Visible to anyone inspecting JS
@say Use server-only, Import 'server-only' in DB modules
@say Check CI, Scan build output for secret patterns

## Quick snippet

@use code

```text
SERVER ONLY: DATABASE_URL, STRIPE_SECRET_KEY
PUBLIC:      NEXT_PUBLIC_SITE_URL
```

@say Only prefix genuinely public values with NEXT_PUBLIC_; keep API keys strictly server-only.

## The takeaway

@use words

Understand which env variables ship to the browser bundle

@say Keep never leak secrets via next_public_ simple, repeatable, and verified in CI.
