---
app: md2video
version: 1
title: Mark Secrets Sensitive in Terraform
format: square
theme: light
accent: "#861bac"
transition: cut
voice: bm_george
music: none
---

# Mark Secrets Sensitive in Terraform

@use title

Stop passwords and keys from printing in CI logs

@say Flag secret variables and outputs sensitive and avoid storing raw secrets in state when possible.

## Practical example

@use code

```hcl
output "db_url" {
  value     = local.url
  sensitive = true
}
```

@say Stop passwords and keys from printing in CI logs

## Step by step

@use steps

1. Redacts stdout: Baseline current behavior first.
2. State still stores it: Make the smallest safe change.
3. Better option: Monitor after rollout.

@say Start by checking redacts stdout.
@say Apply state still stores it carefully.
@say Finish with better option and watch metrics.

## Remember this

@use cards

- :database: Redacts stdout: Hides value from plan and apply logs
- :server: State still stores it: Lock state bucket strictly
- :network: Better option: Use Secrets Manager ephemeral lookups

@say Redacts stdout, Hides value from plan and apply logs
@say State still stores it, Lock state bucket strictly
@say Better option, Use Secrets Manager ephemeral lookups
