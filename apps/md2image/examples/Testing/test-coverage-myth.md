---
app: md2image
version: 1
title: Why 100% Line Coverage Doesn't Guarantee Quality
sizes: story, instagram
theme: light
accent: "#11b661"
background: dots
font: clean
---

# Why 100% Line Coverage Doesn't Guarantee **Quality**

@use title
@label Testing

Coverage finds untested code — assertions prove correctness

## Step by step

@use steps
@background plain

1. Watch diffs: Keep new changed logic well tested
2. Prioritize risk: Auth, billing, parsers first
3. Check mutants: Occasional mutation tests check strength

## At a glance

@use code

```text
Coverage tells you: "Did this line run?"
Assertions tell you: "Was the result actually right?"
```

## Quick check

@use checklist
@background plain

- [x] Watch diffs checked
- [ ] Prioritize risk checked
- [ ] Check mutants checked

## Keep it **simple**

@use punch

```caption
A test executing every line with zero expect() calls scores 100% coverage and catches zero bugs.

Coverage finds untested code — assertions prove correctness

#codecoveragemyth #assertions
```
