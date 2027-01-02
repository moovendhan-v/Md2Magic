---
app: md2image
version: 1
title: Use $? and && / || Cleanly in Shell Scripts
sizes: story, instagram
theme: dark
accent: "#20d5bd"
background: dots
font: bold
---

# Use $? and && / || Cleanly in Shell **Scripts**

@use title
@label Linux

Chain dependent commands safely without silent partial runs

## Step by step

@use steps
@background plain

1. Prevents oops: Never run deploy after failed build
2. Check exit: echo $? shows exact previous status
3. Strict scripts: Pair with set -euo pipefail

## At a glance

@use code

```text
build && test && deploy   -> stops immediately on failure
check_a ; check_b         -> runs both independently
```

## Quick check

@use checklist
@background plain

- [x] Prevents oops checked
- [ ] Check exit checked
- [ ] Strict scripts checked

## Keep it **simple**

@use punch

```caption
Use && so step 2 runs only when step 1 succeeds; use ; only for truly independent checks.

Chain dependent commands safely without silent partial runs

#bashvs #exitstatus
```
