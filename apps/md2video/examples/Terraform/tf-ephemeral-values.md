---
app: md2video
version: 1
title: Keep Ephemeral Secrets Out of State
format: tall
theme: dark
accent: "#eb5114"
transition: fade
voice: af_heart
music: none
---

# Keep Ephemeral Secrets Out of State

@use title

Avoid persisting temporary tokens with ephemeral blocks

@say Use ephemeral resources in modern Terraform so short-lived secrets never get written to tfstate.

## Why it matters

@use cards

- :activity: Cleaner state: Secret never lands in S3 snapshot
- :check: Zero leak risk: Works with write-only arguments
- :circle-check: Modern feature: Check provider and CLI version support

@say Cleaner state, Secret never lands in S3 snapshot
@say Zero leak risk, Works with write-only arguments
@say Modern feature, Check provider and CLI version support

## Quick snippet

@use code

```hcl
ephemeral "aws_secretsmanager_secret_version" "db" {
  secret_id = var.db_secret_arn
}
```

@say Use ephemeral resources in modern Terraform so short-lived secrets never get written to tfstate.

## The takeaway

@use words

Avoid persisting temporary tokens with ephemeral blocks

@say Keep keep ephemeral secrets out of state simple, repeatable, and verified in CI.
