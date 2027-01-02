---
app: md2video
version: 1
title: Define Real RPO and RTO Targets
format: wide
theme: dark
accent: "#6a49d4"
transition: wipe
voice: am_michael
music: none
---

# Define Real RPO and RTO Targets

@use title

Choose backup and failover strategies from business targets

@say Agree how much data loss (RPO) and downtime (RTO) a service tolerates before designing DR.

## Key points to watch

@use cards

- :tag: Drives architecture: Pilot light vs warm standby vs active-active
- :database: Measure honestly: Drill restores against real clocks
- :server: Different tiers: Not every service needs active-active

@say Drives architecture, Pilot light vs warm standby vs active-active
@say Measure honestly, Drill restores against real clocks
@say Different tiers, Not every service needs active-active

## Practical example

@use code

```text
RPO: max data loss tolerated (e.g. 5 min)
RTO: max downtime tolerated  (e.g. 30 min)
```

@say Choose backup and failover strategies from business targets

## Rollout checklist

@use checklist

- [x] Drives architecture verified in staging
- [ ] Measure honestly verified in staging
- [ ] Different tiers verified in staging

@say Confirm drives architecture and measure honestly before shipping.
