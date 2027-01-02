---
app: md2video
version: 1
title: Isolate Stateful and Stateless Stacks
format: square
theme: dark
accent: "#3fc4d5"
transition: circle
voice: af_heart
music: none
---

# Isolate Stateful and Stateless Stacks

@use title

Never risk dropping RDS during a routine API update

@say Split long-lived databases and VPCs into separate Terraform roots from fast-changing app services.

## Practical example

@use code

```text
infra/
  network/
  database/
  services/api/
```

@say Never risk dropping RDS during a routine API update

## Step by step

@use steps

1. Different cadence: Baseline current behavior first.
2. Smaller blast radius: Make the smallest safe change.
3. Faster plans: Monitor after rollout.

@say Start by checking different cadence.
@say Apply smaller blast radius carefully.
@say Finish with faster plans and watch metrics.

## Remember this

@use cards

- :server: Different cadence: Apps deploy daily, VPCs rarely
- :network: Smaller blast radius: Bad app PR cannot touch RDS
- :save: Faster plans: Fewer resources queried per run

@say Different cadence, Apps deploy daily, VPCs rarely
@say Smaller blast radius, Bad app PR cannot touch RDS
@say Faster plans, Fewer resources queried per run
