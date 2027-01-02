---
app: md2video
version: 1
title: Enable Native S3 State Locking
format: wide
theme: dark
accent: "#61df2a"
transition: sheet
voice: am_michael
music: none
---

# Enable Native S3 State Locking

@use title

Simplify new AWS backends with use_lockfile

@say Check modern Terraform S3 backend lockfile support to reduce DynamoDB table boilerplate.

## Key points to watch

@use cards

- :save: Fewer resources: Eliminates separate lock table when supported
- :file-text: Keep encryption: Still enable SSE and versioning
- :activity: Upgrade check: Confirm team Terraform version matches

@say Fewer resources, Eliminates separate lock table when supported
@say Keep encryption, Still enable SSE and versioning
@say Upgrade check, Confirm team Terraform version matches

## Practical example

@use code

```hcl
backend "s3" {
  bucket       = "acme-tfstate"
  key          = "prod.tfstate"
  use_lockfile = true
}
```

@say Simplify new AWS backends with use_lockfile

## Rollout checklist

@use checklist

- [x] Fewer resources verified in staging
- [ ] Keep encryption verified in staging
- [ ] Upgrade check verified in staging

@say Confirm fewer resources and keep encryption before shipping.
