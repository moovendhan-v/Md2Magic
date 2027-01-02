---
app: md2image
version: 1
title: Unit vs Integration vs E2E Decision Guide
sizes: square, linkedin
theme: dark
accent: "#399ad0"
background: paper
font: bold
---

# Unit vs Integration vs E2E Decision **Guide**

@use title
@label Testing

Pick the cheapest test layer that proves the behavior

## Step by step

@use steps
@background plain

1. Faster CI: Right layer keeps PR loops snappy
2. Lower flake: Fewer browser steps means fewer timeouts
3. Solid confidence: Every risk covered once cleanly

## At a glance

@use code

```text
Pure math / parsing  -> Unit test (ms)
SQL / HTTP contract  -> Integration test (sec)
Full login->checkout -> E2E browser test (few)
```

## Quick check

@use checklist
@background plain

- [x] Faster CI checked
- [ ] Lower flake checked
- [ ] Solid confidence checked

## Keep it **simple**

@use punch

```caption
Quick chart helping teams stop over-building slow E2E suites for pure validation logic.

Pick the cheapest test layer that proves the behavior

#unitvsintegrationvse2e
```
