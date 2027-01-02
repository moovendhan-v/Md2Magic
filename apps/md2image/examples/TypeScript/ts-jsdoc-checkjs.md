---
app: md2image
version: 1
title: Type-Check Plain JS Files with @ts-check
sizes: carousel, slide
theme: light
accent: "#893f1f"
background: glow
font: clean
---

# Type-Check Plain JS Files with **@ts-check**

@use title
@label TypeScript

Get autocomplete and safety in .mjs scripts zero-build

## Copy-paste pattern

@use code
@background plain

```js
// @ts-check
/** @param {string} name */
export function greet(name) { return `Hi ${name}`; }
```

## Three things to remember

@use cards

- :tag: No build step: Runs straight in Node unchanged
- :database: Gradual path: Great for migrating legacy JS repos
- :server: IDE magic: Full VS Code squiggles and hover docs

## Before you ship

@use checklist
@background plain

- [x] No build step checked
- [ ] Gradual path checked
- [ ] IDE magic checked

## Save this **TypeScript** note

@use title
@background field

Get autocomplete and safety in .mjs scripts zero-build

@button Bookmark for later

```caption
Add // @ts-check and concise JSDoc comments to catch typos inside build and CLI scripts.

Get autocomplete and safety in .mjs scripts zero-build

#tscheck #jsdoctypescript
```
