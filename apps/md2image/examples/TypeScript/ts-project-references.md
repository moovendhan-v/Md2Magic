---
app: md2image
version: 1
title: Speed Up Monorepo Builds with Project Refs
sizes: github, blog
theme: dark
accent: "#3938dc"
background: grid
font: bold
---

# Speed Up Monorepo Builds with Project **Refs**

@use title
@label TypeScript

Compile only changed packages with tsc --build

## Key takeaways

@use cards
@background plain

- :eye: Incremental CI: Unchanged packages skip full re-checks
- :tag: Clear graph: Stops accidental circular package imports
- :database: Better IDE: Snappy go-to-definition across packages

## Quick reference

@use code

```json
{ "composite": true, "references": [{ "path": "../core" }] }
```

## Action checklist

@use checklist
@background plain

- [x] Incremental CI checked
- [ ] Clear graph checked
- [ ] Better IDE checked

## Save this **TypeScript** note

@use title
@background field

Compile only changed packages with tsc --build

@button Bookmark for later

```caption
Wire tsconfig references and composite flags so large TypeScript workspaces typecheck fast.

Compile only changed packages with tsc --build

#typescriptprojectreferences #monorepo
```
