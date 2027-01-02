---
app: md2video
version: 1
title: AWS WAF Rate-Based Rules
format: tall
theme: light
accent: "#c91d5a"
transition: push
voice: bf_emma
music: none
---

# AWS WAF Rate-Based Rules

@use title

Stop HTTP floods before they hit your ALB

@say Block abusive IPs automatically using AWS WAF rate-based rules attached to CloudFront or ALB.

## Why it matters

@use cards

- :eye: Managed rules: Start with AWS common rule set
- :tag: Count mode: Log matches before switching to block
- :database: Allow-list: Exclude health checks and webhooks

@say Managed rules, Start with AWS common rule set
@say Count mode, Log matches before switching to block
@say Allow-list, Exclude health checks and webhooks

## Quick snippet

@use code

```hcl
rate_based_statement {
  limit              = 2000
  aggregate_key_type = "IP"
}
```

@say Block abusive IPs automatically using AWS WAF rate-based rules attached to CloudFront or ALB.

## The takeaway

@use words

Stop HTTP floods before they hit your ALB

@say Keep aws waf rate-based rules simple, repeatable, and verified in CI.
