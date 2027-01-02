---
app: md2video
version: 1
title: Kubernetes Rolling Update Tuning
format: wide
theme: dark
accent: "#54ded6"
transition: dip
voice: af_heart
music: none
---

# Kubernetes Rolling Update Tuning

@use title

Control surge and unavailable pods during rollouts

@say Tune maxSurge and maxUnavailable so rolling deploys never overload nodes or starve traffic.

## Key points to watch

@use cards

- :gauge: Zero capacity drop: maxUnavailable set to 0
- :clock: Node headroom: Leave room for surge pods
- :refresh-cw: Watch readiness: Slow probes guard bad deploys

@say Zero capacity drop, maxUnavailable set to 0
@say Node headroom, Leave room for surge pods
@say Watch readiness, Slow probes guard bad deploys

## Practical example

@use code

```yaml
strategy:
  type: RollingUpdate
  rollingUpdate:
    maxSurge: 1
    maxUnavailable: 0
```

@say Control surge and unavailable pods during rollouts

## Rollout checklist

@use checklist

- [x] Zero capacity drop verified in staging
- [ ] Node headroom verified in staging
- [ ] Watch readiness verified in staging

@say Confirm zero capacity drop and node headroom before shipping.
