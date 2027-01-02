---
app: md2video
version: 1
title: Tune preStop Hooks and Grace Periods
format: tall
theme: dark
accent: "#deb835"
transition: push
voice: af_heart
music: none
---

# Tune preStop Hooks and Grace Periods

@use title

Eliminate deploy 502s with a short preStop sleep

@say Wait a few seconds in preStop so load balancers finish dropping the pod endpoint before SIGTERM.

## Why it matters

@use cards

- :server: Endpoint race: kube-proxy updates take a moment
- :network: Grace period: Keep terminationGracePeriodSeconds >= drain
- :save: Test deploys: Load test rolling updates continuously

@say Endpoint race, kube-proxy updates take a moment
@say Grace period, Keep terminationGracePeriodSeconds >= drain
@say Test deploys, Load test rolling updates continuously

## Quick snippet

@use code

```yaml
lifecycle:
  preStop:
    exec: { command: ["sh", "-c", "sleep 5"] }
```

@say Wait a few seconds in preStop so load balancers finish dropping the pod endpoint before SIGTERM.

## The takeaway

@use words

Eliminate deploy 502s with a short preStop sleep

@say Keep tune prestop hooks and grace periods simple, repeatable, and verified in CI.
