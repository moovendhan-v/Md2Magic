---
app: md2image
version: 1
title: Parse User Numbers Strictly Without parseInt Bugs
sizes: carousel, slide
theme: light
accent: "#a21151"
background: plain
font: narrow
---

# Parse User Numbers Strictly Without parseInt **Bugs**

@use title
@label JavaScript

Know parseInt('12px') vs Number('12px') differences

## Copy-paste pattern

@use code
@background dots

```text
parseInt("12px", 10)  === 12    (accepts junk!)
Number("12px")        === NaN   (strict)
Number.isFinite(Number("42")) === true
```

## Three things to remember

@use cards

- :save: Always radix 10: If using parseInt, pass radix 10
- :file-text: Reject empty: Number('') returns 0 — check trim() first
- :activity: Best choice: Validate strictly with Zod coercion

## Before you ship

@use checklist
@background dots

- [x] Always radix 10 checked
- [ ] Reject empty checked
- [ ] Best choice checked

## Save this **JavaScript** note

@use title
@background field

Know parseInt('12px') vs Number('12px') differences

@button Bookmark for later

```caption
Use Number() with Number.isFinite() when validating strict numeric inputs from forms or queries.

Know parseInt('12px') vs Number('12px') differences

#parseintvsnumber #isfinite #js
```
