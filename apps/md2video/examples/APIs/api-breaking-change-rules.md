---
app: md2video
version: 1
title: Spot Breaking API Changes Early
format: square
theme: dark
accent: "#1fe097"
transition: slide
voice: af_heart
music: none
---

# Spot Breaking API Changes Early

@use title

Know which edits break clients and which stay safe

@say Add optional fields freely; never rename, remove, or tighten existing response fields silently.

## Practical example

@use code

```text
Safe:     add optional field, add new endpoint
Breaking: rename field, change type, remove key
```

@say Know which edits break clients and which stay safe

## Step by step

@use steps

1. Automate check: Baseline current behavior first.
2. Expand safely: Make the smallest safe change.
3. Communicate dates: Monitor after rollout.

@say Start by checking automate check.
@say Apply expand safely carefully.
@say Finish with communicate dates and watch metrics.

## Remember this

@use cards

- :activity: Automate check: Diff OpenAPI specs in every PR
- :check: Expand safely: Support old and new fields together
- :circle-check: Communicate dates: Give consumers clear sunset headers

@say Automate check, Diff OpenAPI specs in every PR
@say Expand safely, Support old and new fields together
@say Communicate dates, Give consumers clear sunset headers
