---
app: md2video
version: 1
title: Write PR Descriptions Reviewers Love
format: tall
theme: dark
accent: "#35debf"
transition: zoom
voice: af_heart
music: none
---

# Write PR Descriptions Reviewers Love

@use title

Explain why, risk, and how you tested in five lines

@say Give reviewers the goal, key trade-offs, rollback plan, and proof of verification up front.

## Why it matters

@use cards

- :server: Faster approvals: Reviewers skip guessing intent
- :network: Easier bisect: Context lives permanently in GitHub
- :save: Include screenshots: Instant visual check for UI PRs

@say Faster approvals, Reviewers skip guessing intent
@say Easier bisect, Context lives permanently in GitHub
@say Include screenshots, Instant visual check for UI PRs

## Quick snippet

@use code

```text
## Why
## What changed
## How tested
## Rollback / Risk
```

@say Give reviewers the goal, key trade-offs, rollback plan, and proof of verification up front.

## The takeaway

@use words

Explain why, risk, and how you tested in five lines

@say Keep write pr descriptions reviewers love simple, repeatable, and verified in CI.
