---
app: md2image
version: 1
title: Next.js App Router Special Files Map
sizes: carousel, blog
theme: dark
accent: "#27ec7d"
background: grid
font: mono
---

# Next.js App Router Special Files **Map**

@use title
@label Nextjs

Memorize page, layout, loading, error, not-found, and route

## Copy-paste pattern

@use code
@background plain

```text
layout.tsx    -> shared persistent shell
page.tsx      -> route UI
loading.tsx   -> Suspense fallback skeleton
error.tsx     -> ErrorBoundary recovery UI
not-found.tsx -> real 404 page
route.ts      -> HTTP API endpoint
```

## Three things to remember

@use cards

- :eye: Clean convention: Same structure across every route
- :tag: Nested shells: Layouts keep state across tab switches
- :database: Co-locate tests: Keep helper files beside pages safely

## Before you ship

@use checklist
@background plain

- [x] Clean convention checked
- [ ] Nested shells checked
- [ ] Co-locate tests checked

## Save this **Nextjs** note

@use title
@background field

Memorize page, layout, loading, error, not-found, and route

@button Bookmark for later

```caption
One clean visual card mapping every reserved filename in the App Router directory.

Memorize page, layout, loading, error, not-found, and route

#nextjsspecialfiles #approuter
```
