---
app: md2video
version: 1
title: Guard Databases with prevent_destroy
format: square
theme: dark
accent: "#495edf"
transition: circle
voice: am_michael
music: none
---

# Guard Databases with prevent_destroy

@use title

Block accidental Terraform destroys on critical data

@say Add lifecycle prevent_destroy on RDS, S3 buckets, and KMS keys so bad refactors fail safely.

## Practical example

@use code

```hcl
lifecycle {
  prevent_destroy = true
}
```

@say Block accidental Terraform destroys on critical data

## Step by step

@use steps

1. Fail loud: Baseline current behavior first.
2. Explicit override: Make the smallest safe change.
3. Pair backups: Monitor after rollout.

@say Start by checking fail loud.
@say Apply explicit override carefully.
@say Finish with pair backups and watch metrics.

## Remember this

@use cards

- :refresh-cw: Fail loud: Plan stops before deleting prod DB
- :eye: Explicit override: Must edit code and pass PR review
- :tag: Pair backups: Still enable automated snapshots

@say Fail loud, Plan stops before deleting prod DB
@say Explicit override, Must edit code and pass PR review
@say Pair backups, Still enable automated snapshots
