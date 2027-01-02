---
app: md2video
version: 1
title: Compute Savings Plans Strategy
format: wide
theme: dark
accent: "#ea3e9f"
transition: sheet
voice: af_heart
music: none
---

# Compute Savings Plans Strategy

@use title

Cut steady EC2, Fargate, and Lambda compute bills

@say Commit baseline usage to flexible Compute Savings Plans while keeping spikes on On-Demand or Spot.

## Key points to watch

@use cards

- :refresh-cw: Measure baseline: Commit 60-70% of steady floor
- :eye: Cross-service: Covers EC2, Fargate, and Lambda
- :tag: Avoid lock-in: Re-evaluate before 3-year terms

@say Measure baseline, Commit 60-70% of steady floor
@say Cross-service, Covers EC2, Fargate, and Lambda
@say Avoid lock-in, Re-evaluate before 3-year terms

## Practical example

@use terminal

```console
$ aws ce get-savings-plans-purchase-recommendation \
  --savings-plans-type COMPUTE_SP --term-in-years ONE_YEAR
```

@say Cut steady EC2, Fargate, and Lambda compute bills

## Rollout checklist

@use checklist

- [x] Measure baseline verified in staging
- [ ] Cross-service verified in staging
- [ ] Avoid lock-in verified in staging

@say Confirm measure baseline and cross-service before shipping.
