---
app: md2video
version: 1
title: Turn On High-Value tsconfig Flags
format: tall
theme: dark
accent: "#ed31b5"
transition: push
voice: af_heart
music: none
---

# Turn On High-Value tsconfig Flags

@use title

Catch hidden null and index bugs at compile time

@say Enable strict, noUncheckedIndexedAccess, and exactOptionalPropertyTypes on new TypeScript projects.

## Why it matters

@use cards

- :tag: Array safety: arr[0] becomes T | undefined
- :database: Incremental path: Adopt strict per-folder on legacy repos
- :server: Skip emit: Use noEmit true when Vite or esbuild bundles

@say Array safety, arr[0] becomes T | undefined
@say Incremental path, Adopt strict per-folder on legacy repos
@say Skip emit, Use noEmit true when Vite or esbuild bundles

## Quick snippet

@use code

```json
{
  "compilerOptions": {
    "strict": true,
    "noUncheckedIndexedAccess": true
  }
}
```

@say Enable strict, noUncheckedIndexedAccess, and exactOptionalPropertyTypes on new TypeScript projects.

## The takeaway

@use words

Catch hidden null and index bugs at compile time

@say Keep turn on high-value tsconfig flags simple, repeatable, and verified in CI.
