---
app: md2video
version: 1
title: API Gateway Stage Throttling
format: square
theme: light
accent: "#350fb8"
transition: circle
voice: bm_george
music: none
---

# API Gateway Stage Throttling

@use title

Protect Lambda backends from traffic bursts

@say Configure rate and burst limits per API Gateway stage and usage plan to prevent runaway cost.

## Practical example

@use code

```hcl
default_route_settings {
  throttling_burst_limit = 200
  throttling_rate_limit  = 100
}
```

@say Protect Lambda backends from traffic bursts

## Step by step

@use steps

1. Stage cap: Baseline current behavior first.
2. Usage plans: Make the smallest safe change.
3. 429 handling: Monitor after rollout.

@say Start by checking stage cap.
@say Apply usage plans carefully.
@say Finish with 429 handling and watch metrics.

## Remember this

@use cards

- :database: Stage cap: Global guardrail for every route
- :server: Usage plans: Per-customer API key quotas
- :network: 429 handling: Return Retry-After to clients

@say Stage cap, Global guardrail for every route
@say Usage plans, Per-customer API key quotas
@say 429 handling, Return Retry-After to clients
