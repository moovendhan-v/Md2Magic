---
app: md2video
version: 1
title: Scan Terraform with Checkov or Trivy
format: square
theme: light
accent: "#a05713"
transition: circle
voice: bf_emma
music: none
---

# Scan Terraform with Checkov or Trivy

@use title

Catch public buckets and open 0.0.0.0/0 SGs in PRs

@say Add static IaC security scanning in CI so misconfigurations fail before apply.

## Practical example

@use terminal

```console
$ trivy config --severity HIGH,CRITICAL ./infra
```

@say Catch public buckets and open 0.0.0.0/0 SGs in PRs

## Step by step

@use steps

1. Shift left: Baseline current behavior first.
2. Skip explicitly: Make the smallest safe change.
3. Fast run: Monitor after rollout.

@say Start by checking shift left.
@say Apply skip explicitly carefully.
@say Finish with fast run and watch metrics.

## Remember this

@use cards

- :check: Shift left: Catch open SSH ports during code review
- :circle-check: Skip explicitly: Add documented inline ignore reasons
- :layers: Fast run: Finishes in seconds with no AWS creds

@say Shift left, Catch open SSH ports during code review
@say Skip explicitly, Add documented inline ignore reasons
@say Fast run, Finishes in seconds with no AWS creds
