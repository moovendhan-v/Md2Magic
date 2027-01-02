---
app: md2video
version: 1
title: Schedule Terraform Drift Checks
format: tall
theme: dark
accent: "#22d3ac"
transition: zoom
voice: af_heart
music: none
---

# Schedule Terraform Drift Checks

@use title

Alert when manual console clicks diverge from Git

@say Run terraform plan -detailed-exitcode nightly and post diffs to Slack without auto-applying.

## Why it matters

@use cards

- :circle-check: Exit 0: Infrastructure matches Git cleanly
- :layers: Exit 2: Drift detected — send alert with summary
- :gauge: Exit 1: Error — fix credentials or syntax

@say Exit 0, Infrastructure matches Git cleanly
@say Exit 2, Drift detected — send alert with summary
@say Exit 1, Error — fix credentials or syntax

## Quick snippet

@use terminal

```console
$ terraform plan -detailed-exitcode -lock=false
```

@say Run terraform plan -detailed-exitcode nightly and post diffs to Slack without auto-applying.

## The takeaway

@use words

Alert when manual console clicks diverge from Git

@say Keep schedule terraform drift checks simple, repeatable, and verified in CI.
