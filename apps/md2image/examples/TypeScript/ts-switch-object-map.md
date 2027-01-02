---
app: md2image
version: 1
title: Replace Giant Switches with Typed Lookup Maps
sizes: carousel, blog
theme: dark
accent: "#ed319d"
background: plain
font: mono
---

# Replace Giant Switches with Typed Lookup **Maps**

@use title
@label TypeScript

Guarantee every union member has a label or color

## Copy-paste pattern

@use code
@background dots

```ts
const LABEL: Record<Status, string> = {
  open: "Open", paid: "Paid", void: "Void",
};
```

## Three things to remember

@use cards

- :clock: Compact: Easier to scan than 40-line switch block
- :refresh-cw: Exhaustive: Compiler flags any missing key
- :eye: Zero bugs: Lookup replaces fragile fall-through cases

## Before you ship

@use checklist
@background dots

- [x] Compact checked
- [ ] Exhaustive checked
- [ ] Zero bugs checked

## Save this **TypeScript** note

@use title
@background field

Guarantee every union member has a label or color

@button Bookmark for later

```caption
Use Record<Status, string> maps so adding a new status immediately enforces complete UI mapping.

Guarantee every union member has a label or color

#recordexhaustive #typescriptswitch
```
