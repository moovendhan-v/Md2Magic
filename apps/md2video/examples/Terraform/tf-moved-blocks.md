---
app: md2video
version: 1
title: Refactor Without Destroying via moved
format: tall
theme: dark
accent: "#ef43bf"
transition: push
voice: af_heart
music: none
---

# Refactor Without Destroying via moved

@use title

Rename Terraform resources safely without downtime

@say Use moved blocks when reorganizing modules or resource names so live infrastructure stays untouched.

## Why it matters

@use cards

- :gauge: Zero delete: Updates state address cleanly on apply
- :clock: Code reviewable: Safer than manual state mv
- :refresh-cw: Clean up later: Remove block after all envs apply

@say Zero delete, Updates state address cleanly on apply
@say Code reviewable, Safer than manual state mv
@say Clean up later, Remove block after all envs apply

## Quick snippet

@use code

```hcl
moved {
  from = aws_s3_bucket.logs
  to   = module.audit.aws_s3_bucket.logs
}
```

@say Use moved blocks when reorganizing modules or resource names so live infrastructure stays untouched.

## The takeaway

@use words

Rename Terraform resources safely without downtime

@say Keep refactor without destroying via moved simple, repeatable, and verified in CI.
