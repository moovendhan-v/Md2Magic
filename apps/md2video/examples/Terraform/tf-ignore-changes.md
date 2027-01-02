---
app: md2video
version: 1
title: Ignore Autoscaled Fields Safely
format: tall
theme: light
accent: "#bb412a"
transition: zoom
voice: bf_emma
music: none
---

# Ignore Autoscaled Fields Safely

@use title

Stop Terraform from fighting autoscalers or CI tags

@say Use ignore_changes on task desired_count or image tags managed by deployment pipelines.

## Why it matters

@use cards

- :eye: No fight: Deployments update image tags without drift
- :tag: Minimal list: Ignore only truly external attributes
- :database: Document why: Add a brief comment for reviewers

@say No fight, Deployments update image tags without drift
@say Minimal list, Ignore only truly external attributes
@say Document why, Add a brief comment for reviewers

## Quick snippet

@use code

```hcl
lifecycle {
  ignore_changes = [desired_count, task_definition]
}
```

@say Use ignore_changes on task desired_count or image tags managed by deployment pipelines.

## The takeaway

@use words

Stop Terraform from fighting autoscalers or CI tags

@say Keep ignore autoscaled fields safely simple, repeatable, and verified in CI.
