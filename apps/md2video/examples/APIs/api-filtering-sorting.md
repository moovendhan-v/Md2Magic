---
app: md2video
version: 1
title: Safe API Filtering and Sorting
format: tall
theme: light
accent: "#37239a"
transition: push
voice: bf_emma
music: none
---

# Safe API Filtering and Sorting

@use title

Allow-list sort fields so users never inject SQL columns

@say Validate filter operators and map sort names through an explicit whitelist dictionary.

## Why it matters

@use cards

- :clock: Zero SQLi: Never interpolate query.sort directly
- :refresh-cw: Index matched: Only allow sorts backed by indexes
- :eye: Clear 400: Explain allowed filter fields on error

@say Zero SQLi, Never interpolate query.sort directly
@say Index matched, Only allow sorts backed by indexes
@say Clear 400, Explain allowed filter fields on error

## Quick snippet

@use code

```ts
const SORTS = { newest: "created_at DESC", price: "cents ASC" };
const orderBy = SORTS[query.sort] ?? SORTS.newest;
```

@say Validate filter operators and map sort names through an explicit whitelist dictionary.

## The takeaway

@use words

Allow-list sort fields so users never inject SQL columns

@say Keep safe api filtering and sorting simple, repeatable, and verified in CI.
