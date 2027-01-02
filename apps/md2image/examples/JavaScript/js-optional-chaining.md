---
app: md2image
version: 1
title: Safe Nested Access with Optional Chaining
sizes: linkedin, x
theme: light
accent: "#0f5ea3"
background: plain
font: clean
---

# Safe Nested Access with Optional **Chaining**

@use title
@label JavaScript

Replace long a && a.b && a.b.c checks with a?.b?.c

## Step by step

@use steps
@background dots

1. Works calls: Call optional callbacks via onClose?.()
2. Array index: Read safely with items?.[0]?.id
3. Don't overuse: Skip ?. on guaranteed required fields

## At a glance

@use code

```js
const city = user?.address?.city ?? "Unknown";
```

## Quick check

@use checklist
@background dots

- [x] Works calls checked
- [ ] Array index checked
- [ ] Don't overuse checked

## Keep it **simple**

@use punch

```caption
Combine ?. with ?? for concise, null-safe reads without hiding genuine invariant errors.

Replace long a && a.b && a.b.c checks with a?.b?.c

#optionalchaining #javascript
```
