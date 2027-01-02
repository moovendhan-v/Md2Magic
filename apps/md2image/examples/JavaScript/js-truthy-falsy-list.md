---
app: md2image
version: 1
title: All 8 Falsy Values in JavaScript
sizes: story, instagram
theme: dark
accent: "#855ad8"
background: glow
font: bold
---

# All 8 Falsy Values in **JavaScript**

@use title
@label JavaScript

Everything else — including [] and {} — is truthy

## Step by step

@use steps
@background plain

1. Empty array trap: if ([]) is TRUE — check .length
2. Default trap: Prefer ?? over || for numbers/strings
3. Explicit check: Write count > 0, not if (count)

## At a glance

@use code

```text
Falsy:  false, 0, -0, 0n, "", null, undefined, NaN
Truthy: [], {}, "0", "false", new Date()
```

## Quick check

@use checklist
@background plain

- [x] Empty array trap checked
- [ ] Default trap checked
- [ ] Explicit check checked

## Keep it **simple**

@use punch

```caption
Memorize the exact eight falsy values to dodge subtle boolean bugs in conditionals.

Everything else — including [] and {} — is truthy

#falsyvalues #javascripttruthy
```
