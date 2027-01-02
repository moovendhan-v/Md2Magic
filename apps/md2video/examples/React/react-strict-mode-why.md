---
app: md2video
version: 1
title: Why StrictMode Runs Effects Twice
format: tall
theme: dark
accent: "#332acb"
transition: fade
voice: am_michael
music: none
---

# Why StrictMode Runs Effects Twice

@use title

Catch missing cleanups and impure renders in development

@say React StrictMode double-invokes effects only in dev to expose leaks before production.

## Why it matters

@use cards

- :circle-check: Zero prod cost: Disabled automatically in production builds
- :layers: Real bug finder: Flags uncancelled fetches and sockets
- :gauge: Never disable: Fix the underlying cleanup instead

@say Zero prod cost, Disabled automatically in production builds
@say Real bug finder, Flags uncancelled fetches and sockets
@say Never disable, Fix the underlying cleanup instead

## Quick snippet

@use code

```text
Dev StrictMode: mount -> effect -> cleanup -> effect
Production:     runs once
```

@say React StrictMode double-invokes effects only in dev to expose leaks before production.

## The takeaway

@use words

Catch missing cleanups and impure renders in development

@say Keep why strictmode runs effects twice simple, repeatable, and verified in CI.
