---
app: md2image
version: 1
title: Keep Tuple Precision with const Generics
sizes: instagram, linkedin
theme: dark
accent: "#e98620"
background: paper
font: bold
---

# Keep Tuple Precision with const **Generics**

@use title
@label TypeScript

Preserve literal shapes passed into helper functions

## Key takeaways

@use cards
@background plain

- :database: Cleaner calls: Exact literals inferred automatically
- :server: Great DX: Used across TanStack Router and tRPC
- :network: Zero overhead: Pure type inference enhancement

## Quick reference

@use code

```ts
function defineRoutes<const T extends readonly string[]>(r: T) { return r; }
```

## Action checklist

@use checklist
@background plain

- [x] Cleaner calls checked
- [ ] Great DX checked
- [ ] Zero overhead checked

## Save this **TypeScript** note

@use title
@background field

Preserve literal shapes passed into helper functions

@button Bookmark for later

```caption
Use <const T> in TypeScript 5+ so callers skip typing `as const` at every call site.

Preserve literal shapes passed into helper functions

#typescriptconsttypeparameter
```
