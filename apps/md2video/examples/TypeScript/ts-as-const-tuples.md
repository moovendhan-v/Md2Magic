---
app: md2video
version: 1
title: Lock Arrays & Objects with as const
format: tall
theme: light
accent: "#5212ab"
transition: fade
voice: bm_george
music: none
---

# Lock Arrays & Objects with as const

@use title

Derive union types directly from single runtime arrays

@say Mark constant lists as const so one source drives both runtime checks and compile-time unions.

## Why it matters

@use cards

- :clock: DRY source: Never maintain enum plus array separately
- :refresh-cw: Readonly safety: Blocks accidental array mutation
- :eye: Zod friendly: Pass tuple straight into z.enum(ROLES)

@say DRY source, Never maintain enum plus array separately
@say Readonly safety, Blocks accidental array mutation
@say Zod friendly, Pass tuple straight into z.enum(ROLES)

## Quick snippet

@use code

```ts
const ROLES = ["admin", "editor", "viewer"] as const;
type Role = (typeof ROLES)[number];
```

@say Mark constant lists as const so one source drives both runtime checks and compile-time unions.

## The takeaway

@use words

Derive union types directly from single runtime arrays

@say Keep lock arrays & objects with as const simple, repeatable, and verified in CI.
