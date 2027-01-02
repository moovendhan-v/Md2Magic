---
app: md2video
version: 1
title: Skip Heavy CI Jobs on Docs-Only PRs
format: square
theme: dark
accent: "#e5437c"
transition: slide
voice: af_heart
music: none
---

# Skip Heavy CI Jobs on Docs-Only PRs

@use title

Save runner minutes with paths-ignore filters

@say Avoid running full Docker and database tests when a pull request only edits Markdown docs.

## Practical example

@use code

```yaml
on:
  pull_request:
    paths-ignore: ["**.md", "docs/**"]
```

@say Save runner minutes with paths-ignore filters

## Step by step

@use steps

1. Fast doc PRs: Baseline current behavior first.
2. Lower CI bill: Make the smallest safe change.
3. Careful required: Monitor after rollout.

@say Start by checking fast doc prs.
@say Apply lower ci bill carefully.
@say Finish with careful required and watch metrics.

## Remember this

@use cards

- :refresh-cw: Fast doc PRs: Instant merge for README fixes
- :eye: Lower CI bill: Fewer wasted runner minutes
- :tag: Careful required: Use dorny/paths-filter for required checks

@say Fast doc PRs, Instant merge for README fixes
@say Lower CI bill, Fewer wasted runner minutes
@say Careful required, Use dorny/paths-filter for required checks
