---
app: md2video
version: 1
title: Forget Resources Safely with removed
format: square
theme: light
accent: "#11d440"
transition: slide
voice: bm_george
music: none
---

# Forget Resources Safely with removed

@use title

Drop a resource from state without deleting live infra

@say Use declarative removed blocks to stop managing a resource while keeping it alive in AWS.

## Practical example

@use code

```hcl
removed {
  from = aws_s3_bucket.handoff
  lifecycle { destroy = false }
}
```

@say Drop a resource from state without deleting live infra

## Step by step

@use steps

1. Zero delete: Baseline current behavior first.
2. Reviewable diff: Make the smallest safe change.
3. Hand off cleanly: Monitor after rollout.

@say Start by checking zero delete.
@say Apply reviewable diff carefully.
@say Finish with hand off cleanly and watch metrics.

## Remember this

@use cards

- :eye: Zero delete: Keeps live data running safely
- :tag: Reviewable diff: Replaces risky terraform state rm
- :database: Hand off cleanly: Pair with import in new stack

@say Zero delete, Keeps live data running safely
@say Reviewable diff, Replaces risky terraform state rm
@say Hand off cleanly, Pair with import in new stack
