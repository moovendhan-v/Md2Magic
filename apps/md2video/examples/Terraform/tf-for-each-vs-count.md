---
app: md2video
version: 1
title: Prefer for_each Over count
format: square
theme: dark
accent: "#e22870"
transition: slide
voice: af_heart
music: none
---

# Prefer for_each Over count

@use title

Stop list deletions from shifting and rebuilding resources

@say Use for_each with map keys so removing one subnet or queue never recreates all siblings.

## Practical example

@use code

```hcl
resource "aws_sqs_queue" "jobs" {
  for_each = toset(["email", "billing", "export"])
  name     = each.key
}
```

@say Stop list deletions from shifting and rebuilding resources

## Step by step

@use steps

1. count trap: Baseline current behavior first.
2. Stable keys: Make the smallest safe change.
3. Keep count for: Monitor after rollout.

@say Start by checking count trap.
@say Apply stable keys carefully.
@say Finish with keep count for and watch metrics.

## Remember this

@use cards

- :save: count trap: Deleting index 0 recreates indices 1 and 2
- :file-text: Stable keys: for_each addresses by name, not position
- :activity: Keep count for: Simple boolean 0 or 1 toggles

@say count trap, Deleting index 0 recreates indices 1 and 2
@say Stable keys, for_each addresses by name, not position
@say Keep count for, Simple boolean 0 or 1 toggles
