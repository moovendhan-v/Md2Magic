---
app: md2image
version: 1
title: Validate & Narrow with asserts Functions
sizes: carousel, slide
theme: dark
accent: "#1b59da"
background: dots
font: bold
---

# Validate & Narrow with asserts **Functions**

@use title
@label TypeScript

Write assertDefined helpers that narrow the rest of a scope

## Copy-paste pattern

@use code
@background plain

```ts
function assert(cond: unknown, msg: string): asserts cond {
  if (!cond) throw new Error(msg);
}
```

## Three things to remember

@use cards

- :file-text: Flat control flow: Avoids nested pyramid if-blocks
- :activity: Clear failures: Fails immediately with exact message
- :check: Runtime real: Actually verifies invariant, unlike as

## Before you ship

@use checklist
@background plain

- [x] Flat control flow checked
- [ ] Clear failures checked
- [ ] Runtime real checked

## Save this **TypeScript** note

@use title
@background field

Write assertDefined helpers that narrow the rest of a scope

@button Bookmark for later

```caption
Use TypeScript asserts signatures to collapse repetitive null checks into clean early guards.

Write assertDefined helpers that narrow the rest of a scope

#typescriptassertsfunction #narrowing
```
