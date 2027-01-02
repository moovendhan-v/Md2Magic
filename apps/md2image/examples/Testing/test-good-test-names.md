---
app: md2image
version: 1
title: Name Tests Like Clear Specifications
sizes: linkedin, x
theme: light
accent: "#8e1890"
background: glow
font: clean
---

# Name Tests Like Clear **Specifications**

@use title
@label Testing

Read failing CI logs without opening the test file

## Step by step

@use steps
@background plain

1. Fast triage: CI log explains broken business rule
2. Covers edge: One clear sentence per invariant
3. Great docs: Test suite reads like living spec

## At a glance

@use code

```text
Bad:  test("discount works")
Good: test("rejects expired coupon with 422")
```

## Quick check

@use checklist
@background plain

- [x] Fast triage checked
- [ ] Covers edge checked
- [ ] Great docs checked

## Keep it **simple**

@use punch

```caption
State the action and expected outcome clearly instead of vague names like 'test1' or 'works'.

Read failing CI logs without opening the test file

#testnaming #unittest #dx
```
