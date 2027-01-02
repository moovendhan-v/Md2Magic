---
app: md2image
version: 1
title: How Node Resolves Bare, Relative, & Export Imports
sizes: carousel
theme: dark
accent: "#e2b628"
background: paper
font: mono
---

# How Node Resolves Bare, Relative, & Export **Imports**

@use title
@label Node

Debug ERR_MODULE_NOT_FOUND quickly every time

## Key takeaways

@use cards
@background plain

- :database: Use node: prefix: Clear distinction from npm packages
- :server: Skip deep imports: Import only documented entrypoints
- :network: Verify exports: Check publint before publishing

## Quick reference

@use code

```text
./foo.js       -> exact relative file (ESM needs ext)
@org/pkg       -> package.json "exports" field
node:crypto    -> built-in module (always use node: prefix)
```

## Action checklist

@use checklist
@background plain

- [x] Use node checked
- [ ] Skip deep imports checked
- [ ] Verify exports checked

## Save this **Node** note

@use title
@background field

Debug ERR_MODULE_NOT_FOUND quickly every time

@button Bookmark for later

```caption
Visual guide to ./relative.js, package.json exports, and node_modules lookup rules.

Debug ERR_MODULE_NOT_FOUND quickly every time

#nodeesmresolution #nodeprefix
```
