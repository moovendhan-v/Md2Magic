---
app: md2video
version: 1
title: Pin Terraform and Provider Versions
format: wide
theme: light
accent: "#0e6d9a"
transition: dip
voice: bf_emma
music: none
---

# Pin Terraform and Provider Versions

@use title

Prevent surprise breaking upgrades on CI runners

@say Use pessimistic version constraints inside required_providers so major bumps wait for review.

## Key points to watch

@use cards

- :network: No wildcards: Avoid unpinned >= constraints
- :save: Minor safe: ~> 5.80 allows patches and minors
- :file-text: Scheduled bumps: Upgrade intentionally with Renovate

@say No wildcards, Avoid unpinned >= constraints
@say Minor safe, ~> 5.80 allows patches and minors
@say Scheduled bumps, Upgrade intentionally with Renovate

## Practical example

@use code

```hcl
required_providers {
  aws = { source = "hashicorp/aws", version = "~> 5.80" }
}
```

@say Prevent surprise breaking upgrades on CI runners

## Rollout checklist

@use checklist

- [x] No wildcards verified in staging
- [ ] Minor safe verified in staging
- [ ] Scheduled bumps verified in staging

@say Confirm no wildcards and minor safe before shipping.
