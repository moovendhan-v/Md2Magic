---
app: md2video
version: 1
title: ALB Sticky Sessions Trade-offs
format: wide
theme: dark
accent: "#4ddb43"
transition: wipe
voice: af_heart
music: none
---

# ALB Sticky Sessions Trade-offs

@use title

Know when stickiness helps or hurts scaling

@say Avoid sticky sessions for stateless APIs and understand cookie stickiness when legacy apps need it.

## Key points to watch

@use cards

- :tag: Stateless first: Store sessions in Redis instead
- :database: Skewed load: One hot pod breaks even balancing
- :server: Draining impact: Sticky clients reconnect on deploy

@say Stateless first, Store sessions in Redis instead
@say Skewed load, One hot pod breaks even balancing
@say Draining impact, Sticky clients reconnect on deploy

## Practical example

@use code

```hcl
stickiness {
  type            = "lb_cookie"
  cookie_duration = 3600
  enabled         = true
}
```

@say Know when stickiness helps or hurts scaling

## Rollout checklist

@use checklist

- [x] Stateless first verified in staging
- [ ] Skewed load verified in staging
- [ ] Draining impact verified in staging

@say Confirm stateless first and skewed load before shipping.
