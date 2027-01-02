---
app: md2video
version: 1
title: Catch Broken Flows with Synthetic Checks
format: wide
theme: light
accent: "#bca620"
transition: wipe
voice: bf_emma
music: none
---

# Catch Broken Flows with Synthetic Checks

@use title

Test login and checkout every minute from outside your VPC

@say Run scripted synthetic probes externally so real user-facing outages trigger before complaints arrive.

## Key points to watch

@use cards

- :layers: Outside-in truth: Sees exact DNS/CDN path users hit
- :gauge: Minimal noise: Keep probes simple and deterministic
- :clock: Alert two regions: Avoid paging on single-ISP blips

@say Outside-in truth, Sees exact DNS/CDN path users hit
@say Minimal noise, Keep probes simple and deterministic
@say Alert two regions, Avoid paging on single-ISP blips

## Practical example

@use code

```text
Every 1m: load home -> verify API /readyz -> assert TLS valid
Runs outside cluster to catch DNS and CDN failures
```

@say Test login and checkout every minute from outside your VPC

## Rollout checklist

@use checklist

- [x] Outside-in truth verified in staging
- [ ] Minimal noise verified in staging
- [ ] Alert two regions verified in staging

@say Confirm outside-in truth and minimal noise before shipping.
