---
app: md2video
version: 1
title: Route 53 Active Health Checks
format: tall
theme: light
accent: "#c0861b"
transition: fade
voice: bf_emma
music: none
---

# Route 53 Active Health Checks

@use title

Detect regional outages and fail over cleanly

@say Configure HTTPS health checks in Route 53 that point at a deep readiness endpoint.

## Why it matters

@use cards

- :layers: Right endpoint: Check critical dependency health
- :gauge: Fast interval: 10s checks speed outage detection
- :clock: SNS alarm: Page responders when threshold trips

@say Right endpoint, Check critical dependency health
@say Fast interval, 10s checks speed outage detection
@say SNS alarm, Page responders when threshold trips

## Quick snippet

@use code

```hcl
resource "aws_route53_health_check" "api" {
  fqdn          = "api.example.com"
  port          = 443
  type          = "HTTPS"
  resource_path = "/readyz"
}
```

@say Configure HTTPS health checks in Route 53 that point at a deep readiness endpoint.

## The takeaway

@use words

Detect regional outages and fail over cleanly

@say Keep route 53 active health checks simple, repeatable, and verified in CI.
