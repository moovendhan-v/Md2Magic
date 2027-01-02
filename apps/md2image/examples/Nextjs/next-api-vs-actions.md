---
app: md2image
version: 1
title: Server Actions vs Route Handlers Decision Guide
sizes: carousel, slide
theme: dark
accent: "#e03e48"
background: plain
font: mono
---

# Server Actions vs Route Handlers Decision **Guide**

@use title
@label Nextjs

Pick the right backend endpoint style in Next.js App Router

## Copy-paste pattern

@use code
@background dots

```text
Internal form mutation   -> Server Action (+ auth + Zod)
Public API / webhook     -> route.ts Route Handler
Download / SSE streaming -> route.ts Route Handler
```

## Three things to remember

@use cards

- :clock: Auth both: Always verify session & ownership
- :refresh-cw: No GET action: Actions are POST mutations only
- :eye: Clear contract: Document public route.ts in OpenAPI

## Before you ship

@use checklist
@background dots

- [x] Auth both checked
- [ ] No GET action checked
- [ ] Clear contract checked

## Save this **Nextjs** note

@use title
@background field

Pick the right backend endpoint style in Next.js App Router

@button Bookmark for later

```caption
Use Server Actions for internal UI form mutations and Route Handlers for public REST APIs & webhooks.

Pick the right backend endpoint style in Next.js App Router

#serveractionsvsroutets #nextjs
```
