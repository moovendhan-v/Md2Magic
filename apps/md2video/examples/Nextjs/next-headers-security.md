---
app: md2video
version: 1
title: Set Security Headers in next.config
format: tall
theme: light
accent: "#3c25a2"
transition: push
voice: bf_emma
music: none
---

# Set Security Headers in next.config

@use title

Add CSP, nosniff, and referrer policy globally

@say Configure response headers once in next.config so every route inherits strong browser defaults.

## Why it matters

@use cards

- :database: Defense default: Covers pages, assets, and APIs
- :server: Test CSP: Use Report-Only first to spot inline scripts
- :network: Audit live: Verify headers with curl -sI

@say Defense default, Covers pages, assets, and APIs
@say Test CSP, Use Report-Only first to spot inline scripts
@say Audit live, Verify headers with curl -sI

## Quick snippet

@use code

```ts
{ key: "X-Content-Type-Options", value: "nosniff" },
{ key: "Referrer-Policy", value: "strict-origin-when-cross-origin" }
```

@say Configure response headers once in next.config so every route inherits strong browser defaults.

## The takeaway

@use words

Add CSP, nosniff, and referrer policy globally

@say Keep set security headers in next.config simple, repeatable, and verified in CI.
