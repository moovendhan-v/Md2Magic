---
app: md2image
version: 1
title: Use const by Default, let When Reassigning
sizes: carousel, slide
theme: dark
accent: "#47e1d6"
background: gradient
font: mono
---

# Use const by Default, let When **Reassigning**

@use title
@label JavaScript

Leave var in legacy ES5 code permanently

## Copy-paste pattern

@use code
@background plain

```text
const: default (no reassignment)
let:   counters, loop accumulators
var:   avoid (function-scoped & hoisted)
```

## Three things to remember

@use cards

- :layers: Note objects: const prevents reassigning binding, not mutating
- :gauge: Loop safe: Fresh binding per iteration with let
- :clock: Clearer reads: Signals intent to teammates immediately

## Before you ship

@use checklist
@background plain

- [x] Note objects checked
- [ ] Loop safe checked
- [ ] Clearer reads checked

## Save this **JavaScript** note

@use title
@background field

Leave var in legacy ES5 code permanently

@button Bookmark for later

```caption
Block-scoped const signals stable bindings and eliminates hoisting and loop closure surprises.

Leave var in legacy ES5 code permanently

#constvsletvsvar #hoisting #js
```
