---
app: md2image
version: 1
title: Know &&, ||, and ?? Return Values
sizes: square, linkedin
theme: light
accent: "#bd289c"
background: corner
font: narrow
---

# Know &&, ||, and ?? Return **Values**

@use title
@label JavaScript

Logical operators return operands, not just booleans

## Step by step

@use steps
@background plain

1. Explicit boolean: Use ternary or > 0 in JSX
2. Value pick: ?? falls back only on null/undefined
3. Clean default: Keep || strictly for booleans

## At a glance

@use code

```text
0 && <Badge />       // renders "0" in React!
count > 0 && <Badge /> // safe boolean check
```

## Quick check

@use checklist
@background plain

- [x] Explicit boolean checked
- [ ] Value pick checked
- [ ] Clean default checked

## Keep it **simple**

@use punch

```caption
Remember React's `count && <Badge />` trap renders a literal zero on screen.

Logical operators return operands, not just booleans

#shortcircuit #react0bug
```
