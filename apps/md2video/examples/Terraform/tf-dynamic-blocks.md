---
app: md2video
version: 1
title: Use Dynamic Blocks Sparingly
format: tall
theme: light
accent: "#2eb120"
transition: push
voice: bm_george
music: none
---

# Use Dynamic Blocks Sparingly

@use title

Generate repeated ingress rules cleanly without clutter

@say Use dynamic blocks when inputs are genuinely variable lists while keeping plain blocks readable.

## Why it matters

@use cards

- :file-text: DRY only when needed: Skip if only 2 static rules
- :activity: Clear diffs: Reviewers understand resulting ports
- :check: Validate inputs: Constrain allowed CIDRs tightly

@say DRY only when needed, Skip if only 2 static rules
@say Clear diffs, Reviewers understand resulting ports
@say Validate inputs, Constrain allowed CIDRs tightly

## Quick snippet

@use code

```hcl
dynamic "ingress" {
  for_each = var.allowed_ports
  content { from_port = ingress.value; to_port = ingress.value }
}
```

@say Use dynamic blocks when inputs are genuinely variable lists while keeping plain blocks readable.

## The takeaway

@use words

Generate repeated ingress rules cleanly without clutter

@say Keep use dynamic blocks sparingly simple, repeatable, and verified in CI.
