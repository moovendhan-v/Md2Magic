---
app: md2video
version: 1
title: Topology Spread across Zones
format: wide
theme: dark
accent: "#dc6e18"
transition: wipe
voice: af_heart
music: none
---

# Topology Spread across Zones

@use title

Guarantee replicas never cluster in one AZ

@say Use topologySpreadConstraints so pods distribute evenly across availability zones.

## Key points to watch

@use cards

- :circle-check: Survive AZ loss: Even spread avoids single-zone failure
- :layers: MaxSkew 1: Keeps replica counts balanced
- :gauge: Combine with PDB: Safe drains plus zone resilience

@say Survive AZ loss, Even spread avoids single-zone failure
@say MaxSkew 1, Keeps replica counts balanced
@say Combine with PDB, Safe drains plus zone resilience

## Practical example

@use code

```yaml
topologySpreadConstraints:
  - maxSkew: 1
    topologyKey: topology.kubernetes.io/zone
    whenUnsatisfiable: DoNotSchedule
```

@say Guarantee replicas never cluster in one AZ

## Rollout checklist

@use checklist

- [x] Survive AZ loss verified in staging
- [ ] MaxSkew 1 verified in staging
- [ ] Combine with PDB verified in staging

@say Confirm survive az loss and maxskew 1 before shipping.
