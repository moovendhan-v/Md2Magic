---
app: md2image
version: 1
title: Keep Callback Props Flexible with Unions
sizes: instagram, linkedin
theme: light
accent: "#26abc0"
background: corner
font: clean
---

# Keep Callback Props Flexible with **Unions**

@use title
@label TypeScript

Avoid over-constraining event handler types in React

## Key takeaways

@use cards
@background plain

- :gauge: Better reuse: Functions taking readonly arrays accept both
- :clock: Skip rigid enums: String unions compose cleanly
- :refresh-cw: Clear errors: Smaller types produce readable diagnostics

## Quick reference

@use code

```text
Good: onChange: (value: string) => void
Wide: accept readonly T[] instead of mutable T[]
```

## Action checklist

@use checklist
@background plain

- [x] Better reuse checked
- [ ] Skip rigid enums checked
- [ ] Clear errors checked

## Save this **TypeScript** note

@use title
@background field

Avoid over-constraining event handler types in React

@button Bookmark for later

```caption
Remember parameter types are contravariant while return types are covariant.

Avoid over-constraining event handler types in React

#typescriptvariance #readonlyparam
```
