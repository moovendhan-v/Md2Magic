---
app: md2video
version: 1
title: Write Native Terraform Tests
format: wide
theme: light
accent: "#b526ab"
transition: sheet
voice: bm_george
music: none
---

# Write Native Terraform Tests

@use title

Assert tags, CIDRs, and conditions before deploying

@say Use .tftest.hcl files with mock providers to verify module logic automatically in CI.

## Key points to watch

@use cards

- :layers: Fast plans: Verify logic without creating real AWS infra
- :gauge: Catch regressions: Run before releasing module tags
- :clock: Combine apply tests: Smoke-test critical modules in sandbox

@say Fast plans, Verify logic without creating real AWS infra
@say Catch regressions, Run before releasing module tags
@say Combine apply tests, Smoke-test critical modules in sandbox

## Practical example

@use code

```hcl
run "valid_env" {
  command = plan
  assert {
    condition     = aws_s3_bucket.this.bucket == "acme-prod"
    error_message = "Unexpected bucket name"
  }
}
```

@say Assert tags, CIDRs, and conditions before deploying

## Rollout checklist

@use checklist

- [x] Fast plans verified in staging
- [ ] Catch regressions verified in staging
- [ ] Combine apply tests verified in staging

@say Confirm fast plans and catch regressions before shipping.
