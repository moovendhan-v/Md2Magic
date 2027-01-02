---
app: md2video
version: 1
title: Keep Modules Decoupled with Data Sources
format: square
theme: dark
accent: "#b0ed45"
transition: cut
voice: am_michael
music: none
---

# Keep Modules Decoupled with Data Sources

@use title

Reference shared VPCs without hardcoding account IDs

@say Use data sources for AMIs, AZs, and caller identity so modules stay portable across accounts.

## Practical example

@use code

```hcl
data "aws_caller_identity" "current" {}
data "aws_region" "current" {}
```

@say Reference shared VPCs without hardcoding account IDs

## Step by step

@use steps

1. No magic IDs: Baseline current behavior first.
2. Fresh AMIs: Make the smallest safe change.
3. Avoid circular deps: Monitor after rollout.

@say Start by checking no magic ids.
@say Apply fresh amis carefully.
@say Finish with avoid circular deps and watch metrics.

## Remember this

@use cards

- :gauge: No magic IDs: Dynamically resolve account and region
- :clock: Fresh AMIs: Pin owners and filter carefully
- :refresh-cw: Avoid circular deps: Split shared networking first

@say No magic IDs, Dynamically resolve account and region
@say Fresh AMIs, Pin owners and filter carefully
@say Avoid circular deps, Split shared networking first
