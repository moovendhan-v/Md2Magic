---
app: md2video
version: 1
title: Server vs Client Components Boundary
format: tall
theme: light
accent: "#971d9f"
transition: push
voice: bm_george
music: none
---

# Server vs Client Components Boundary

@use title

Push 'use client' down to interactive leaf components

@say Keep data fetching, secrets, and heavy markdown parsers inside Server Components to shrink client JS.

## Why it matters

@use cards

- :clock: Less browser JS: Server libs never ship to client
- :refresh-cw: Safe secrets: Read DB and API keys directly on server
- :eye: Pass serializable: Keep props plain JSON across boundary

@say Less browser JS, Server libs never ship to client
@say Safe secrets, Read DB and API keys directly on server
@say Pass serializable, Keep props plain JSON across boundary

## Quick snippet

@use code

```tsx
"use client";
// Only wrap the interactive button or toggle, not the whole page
```

@say Keep data fetching, secrets, and heavy markdown parsers inside Server Components to shrink client JS.

## The takeaway

@use words

Push 'use client' down to interactive leaf components

@say Keep server vs client components boundary simple, repeatable, and verified in CI.
