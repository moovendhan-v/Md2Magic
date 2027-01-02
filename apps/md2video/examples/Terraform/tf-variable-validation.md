---
app: md2video
version: 1
title: Validate Terraform Inputs Early
format: wide
theme: dark
accent: "#35e985"
transition: sheet
voice: af_heart
music: none
---

# Validate Terraform Inputs Early

@use title

Fail invalid CIDRs and env names before calling AWS

@say Write variable validation blocks so typos get caught locally during terraform validate.

## Key points to watch

@use cards

- :tag: Fast feedback: Catches mistakes before plan API calls
- :database: Clear error: Tell engineers exactly what is valid
- :server: Combine checks: Regex-check ARNs, regions, and CIDRs

@say Fast feedback, Catches mistakes before plan API calls
@say Clear error, Tell engineers exactly what is valid
@say Combine checks, Regex-check ARNs, regions, and CIDRs

## Practical example

@use code

```hcl
variable "env" {
  type = string
  validation {
    condition     = contains(["dev", "staging", "prod"], var.env)
    error_message = "env must be dev, staging, or prod."
  }
}
```

@say Fail invalid CIDRs and env names before calling AWS

## Rollout checklist

@use checklist

- [x] Fast feedback verified in staging
- [ ] Clear error verified in staging
- [ ] Combine checks verified in staging

@say Confirm fast feedback and clear error before shipping.
