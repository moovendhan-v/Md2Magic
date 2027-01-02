---
app: md2video
version: 1
title: Use Log Levels Consistently
format: wide
theme: dark
accent: "#d6292c"
transition: dip
voice: af_heart
music: none
---

# Use Log Levels Consistently

@use title

Keep info useful, warn actionable, and error truly broken

@say Stop logging expected 404s or validation errors at ERROR level so real bugs stand out.

## Key points to watch

@use cards

- :activity: Clean alerts: Only ERROR spikes signal real trouble
- :check: Cut log bill: Drop verbose per-row loop logging
- :circle-check: Consistent schema: Always emit JSON to stdout

@say Clean alerts, Only ERROR spikes signal real trouble
@say Cut log bill, Drop verbose per-row loop logging
@say Consistent schema, Always emit JSON to stdout

## Practical example

@use code

```text
ERROR: needs human investigation
WARN:  degraded or retried, still succeeded
INFO:  key business lifecycle events
DEBUG: off in prod
```

@say Keep info useful, warn actionable, and error truly broken

## Rollout checklist

@use checklist

- [x] Clean alerts verified in staging
- [ ] Cut log bill verified in staging
- [ ] Consistent schema verified in staging

@say Confirm clean alerts and cut log bill before shipping.
