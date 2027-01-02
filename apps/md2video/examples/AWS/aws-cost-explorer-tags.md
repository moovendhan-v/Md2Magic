---
app: md2video
version: 1
title: AWS Cost Allocation Tags
format: tall
theme: light
accent: "#23899a"
transition: zoom
voice: bf_emma
music: none
---

# AWS Cost Allocation Tags

@use title

Track exact cloud spend per team and environment

@say Apply mandatory Environment, Service, and Owner tags so Cost Explorer shows who spends what.

## Why it matters

@use cards

- :clock: Default tags: Enforce automatically in Terraform
- :refresh-cw: Activate billing: Turn keys on in Billing console
- :eye: Budgets alerts: Notify before monthly caps break

@say Default tags, Enforce automatically in Terraform
@say Activate billing, Turn keys on in Billing console
@say Budgets alerts, Notify before monthly caps break

## Quick snippet

@use code

```hcl
provider "aws" {
  default_tags {
    tags = { Service = "orders", Env = "prod" }
  }
}
```

@say Apply mandatory Environment, Service, and Owner tags so Cost Explorer shows who spends what.

## The takeaway

@use words

Track exact cloud spend per team and environment

@say Keep aws cost allocation tags simple, repeatable, and verified in CI.
