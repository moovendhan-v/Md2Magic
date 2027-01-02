---
app: md2image
version: 1
title: Run TypeScript Natively in Node 22+
sizes: story, instagram
theme: light
accent: "#42b017"
background: dots
font: narrow
---

# Run TypeScript Natively in Node **22+**

@use title
@label TypeScript

Write lightweight scripts without ts-node or build steps

## Step by step

@use steps
@background plain

1. Instant run: Zero transpile step for small tooling
2. Erasable only: Skip param properties and enums
3. Enable flag: Add erasableSyntaxOnly in tsconfig

## At a glance

@use terminal

```console
$ node scripts/check.ts
```

## Quick check

@use checklist
@background plain

- [x] Instant run checked
- [ ] Erasable only checked
- [ ] Enable flag checked

## Keep it **simple**

@use punch

```caption
Stick to erasable TS syntax (no enums/namespaces) so modern Node executes .ts files directly.

Write lightweight scripts without ts-node or build steps

#nodenativetypescript #striptypes
```
