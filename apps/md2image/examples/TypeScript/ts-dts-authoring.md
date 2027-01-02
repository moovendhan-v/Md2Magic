---
app: md2image
version: 1
title: Keep Library Types Crisp & Minimal
sizes: github, blog
theme: light
accent: "#6ba50d"
background: plain
font: narrow
---

# Keep Library Types Crisp & **Minimal**

@use title
@label TypeScript

Export clean input/output types without leaking internals

## Key takeaways

@use cards
@background dots

- :save: Smaller IDE load: Simpler types autocomplete faster
- :file-text: Fewer breaks: Internal refactors stay hidden
- :activity: Zero dupes: Ship matching ESM + CJS declarations

## Quick reference

@use code

```text
1. Enable declaration: true in tsconfig
2. Export public types cleanly from index.ts
3. Verify bundle with publint or attw
```

## Action checklist

@use checklist
@background dots

- [x] Smaller IDE load checked
- [ ] Fewer breaks checked
- [ ] Zero dupes checked

## Save this **TypeScript** note

@use title
@background field

Export clean input/output types without leaking internals

@button Bookmark for later

```caption
Mark internal helpers private and check generated .d.ts files before publishing npm packages.

Export clean input/output types without leaking internals

#typescriptdts #npmpackage #publint
```
