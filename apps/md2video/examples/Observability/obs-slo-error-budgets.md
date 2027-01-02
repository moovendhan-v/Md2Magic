---
app: md2video
version: 1
title: Turn Uptime Goals into Error Budgets
format: wide
theme: light
accent: "#8b1d7f"
transition: sheet
voice: bm_george
music: none
---

# Turn Uptime Goals into Error Budgets

@use title

Balance feature velocity with reliability using SLOs

@say Track remaining monthly error budget so teams ship fast when healthy and harden when burning fast.

## Key points to watch

@use cards

- :network: Shared metric: Aligns product and engineering goals
- :save: Multi-window burn: Alert fast on sudden severe outages
- :file-text: Avoid 100%: Leaving zero budget freezes all innovation

@say Shared metric, Aligns product and engineering goals
@say Multi-window burn, Alert fast on sudden severe outages
@say Avoid 100%, Leaving zero budget freezes all innovation

## Practical example

@use code

```text
99.9% SLO = ~43 min downtime budget / 30 days
Budget left -> ship features | Budget empty -> fix reliability
```

@say Balance feature velocity with reliability using SLOs

## Rollout checklist

@use checklist

- [x] Shared metric verified in staging
- [ ] Multi-window burn verified in staging
- [ ] Avoid 100% verified in staging

@say Confirm shared metric and multi-window burn before shipping.
