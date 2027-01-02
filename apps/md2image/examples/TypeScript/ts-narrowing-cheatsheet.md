---
app: md2image
version: 1
title: Five Ways to Narrow Types in TS
sizes: carousel, slide
theme: light
accent: "#bac224"
background: corner
font: narrow
---

# Five Ways to Narrow Types in **TS**

@use title
@label TypeScript

Move safely from unknown to exact types without casts

## Copy-paste pattern

@use code
@background plain

```text
typeof x === "string"   | x instanceof Error
"email" in obj          | x !== null
isUser(x)               | switch (x.kind)
```

## Three things to remember

@use cards

- :gauge: Zero casts: Let control flow prove types honestly
- :clock: Catch bugs: Compiler flags dead branches automatically
- :refresh-cw: Pair unions: Unlock exact variant fields

## Before you ship

@use checklist
@background plain

- [x] Zero casts checked
- [ ] Catch bugs checked
- [ ] Pair unions checked

## Save this **TypeScript** note

@use title
@background field

Move safely from unknown to exact types without casts

@button Bookmark for later

```caption
Visual guide covering typeof, instanceof, in operator, equality checks, and custom guards.

Move safely from unknown to exact types without casts

#typescriptnarrowing #typeof #instanceof
```
