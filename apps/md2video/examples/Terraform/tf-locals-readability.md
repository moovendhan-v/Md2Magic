---
app: md2video
version: 1
title: Simplify Expressions with locals
format: tall
theme: dark
accent: "#9437e6"
transition: push
voice: am_michael
music: none
---

# Simplify Expressions with locals

@use title

Give repeated names and tag maps one source of truth

@say Compute prefixes, tags, and conditional flags in locals instead of duplicating string interpolation.

## Why it matters

@use cards

- :tag: DRY naming: Change convention in exactly one line
- :database: Clearer plans: Easier to read complex module logic
- :server: Avoid overuse: Do not hide trivial literals unnecessarily

@say DRY naming, Change convention in exactly one line
@say Clearer plans, Easier to read complex module logic
@say Avoid overuse, Do not hide trivial literals unnecessarily

## Quick snippet

@use code

```hcl
locals {
  prefix = "${var.org}-${var.env}-${var.service}"
}
```

@say Compute prefixes, tags, and conditional flags in locals instead of duplicating string interpolation.

## The takeaway

@use words

Give repeated names and tag maps one source of truth

@say Keep simplify expressions with locals simple, repeatable, and verified in CI.
