---
app: md2video
version: 1
title: Test Multiple Node Versions with Matrix
format: wide
theme: light
accent: "#1075ad"
transition: dip
voice: bf_emma
music: none
---

# Test Multiple Node Versions with Matrix

@use title

Cover LTS and latest runtimes in parallel with one job

@say Define a GitHub Actions strategy.matrix to test OS and runtime combos simultaneously.

## Key points to watch

@use cards

- :clock: No duplicate YAML: One clean job definition
- :refresh-cw: fail-fast false: See every version result in one run
- :eye: Add excludes: Skip invalid OS/runtime combinations

@say No duplicate YAML, One clean job definition
@say fail-fast false, See every version result in one run
@say Add excludes, Skip invalid OS/runtime combinations

## Practical example

@use code

```yaml
strategy:
  fail-fast: false
  matrix:
    node: [20, 22, 24]
```

@say Cover LTS and latest runtimes in parallel with one job

## Rollout checklist

@use checklist

- [x] No duplicate YAML verified in staging
- [ ] fail-fast false verified in staging
- [ ] Add excludes verified in staging

@say Confirm no duplicate yaml and fail-fast false before shipping.
