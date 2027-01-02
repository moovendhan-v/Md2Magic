---
app: md2image
version: 1
title: Never Use Boxed String, Number, or Object Types
sizes: carousel
theme: light
accent: "#a31cb5"
background: gradient
font: narrow
---

# Never Use Boxed String, Number, or Object **Types**

@use title
@label TypeScript

Always use lowercase string, number, boolean, and Record

## Key takeaways

@use cards
@background plain

- :server: Primitive strict: Avoids boxed wrapper object traps
- :network: {} trap: Empty braces match everything except null/undefined
- :save: Lint rule: ESLint flags banned wrapper types

## Quick reference

@use code

```text
Bad:  String, Number, Boolean, Function, Object
Good: string, number, boolean, (...args) => R, Record<string, unknown>
```

## Action checklist

@use checklist
@background plain

- [x] Primitive strict checked
- [ ] {} trap checked
- [ ] Lint rule checked

## Save this **TypeScript** note

@use title
@background field

Always use lowercase string, number, boolean, and Record

@button Bookmark for later

```caption
Uppercase String and {} accept unintended values in TypeScript — use primitive lowercase types.

Always use lowercase string, number, boolean, and Record

#typescriptlowercaseprimitives #bantypes
```
