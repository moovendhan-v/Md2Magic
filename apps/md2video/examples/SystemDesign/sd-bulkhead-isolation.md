---
app: md2video
version: 1
title: Isolate Failures with the Bulkhead Pattern
format: tall
theme: dark
accent: "#2bd437"
transition: zoom
voice: am_michael
music: none
---

# Isolate Failures with the Bulkhead Pattern

@use title

Give slow integrations their own thread/connection pools

@say Split pools per external dependency so one stalled email provider never starves checkout traffic.

## Why it matters

@use cards

- :activity: Containment: Like ship compartments stopping flooding
- :check: Separate timeouts: Tune per dependency SLA
- :circle-check: Easy start: Limit concurrency per client wrapper

@say Containment, Like ship compartments stopping flooding
@say Separate timeouts, Tune per dependency SLA
@say Easy start, Limit concurrency per client wrapper

## Quick snippet

@use code

```text
Pool A: Payments | Pool B: Email | Pool C: Search
Slow email fills Pool B only — payments stay green
```

@say Split pools per external dependency so one stalled email provider never starves checkout traffic.

## The takeaway

@use words

Give slow integrations their own thread/connection pools

@say Keep isolate failures with the bulkhead pattern simple, repeatable, and verified in CI.
