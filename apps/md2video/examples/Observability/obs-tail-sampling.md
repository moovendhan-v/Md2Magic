---
app: md2video
version: 1
title: Keep Every Error Trace with Tail Sampling
format: tall
theme: light
accent: "#ab1267"
transition: zoom
voice: bm_george
music: none
---

# Keep Every Error Trace with Tail Sampling

@use title

Cut tracing bills 90% without dropping slow or failed calls

@say Sample boring fast 200 OK traces lightly while keeping 100% of errors and high-latency outliers.

## Why it matters

@use cards

- :clock: Smart spend: Pay storage for traces worth reading
- :refresh-cw: Fast triage: Rare 500s are always captured
- :eye: Full trace: Wait briefly at collector before deciding

@say Smart spend, Pay storage for traces worth reading
@say Fast triage, Rare 500s are always captured
@say Full trace, Wait briefly at collector before deciding

## Quick snippet

@use code

```yaml
policies:
  - { name: errors, type: status_code, status_code: { status_codes: [ERROR] } }
  - { name: slow, type: latency, latency: { threshold_ms: 500 } }
```

@say Sample boring fast 200 OK traces lightly while keeping 100% of errors and high-latency outliers.

## The takeaway

@use words

Cut tracing bills 90% without dropping slow or failed calls

@say Keep keep every error trace with tail sampling simple, repeatable, and verified in CI.
