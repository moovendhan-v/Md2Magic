---
app: md2video
version: 1
title: ESM vs CommonJS Interop Rules
format: wide
theme: light
accent: "#3e0e9a"
transition: sheet
voice: bf_emma
music: none
---

# ESM vs CommonJS Interop Rules

@use title

Avoid require/import errors in modern Node.js projects

@say Set type module intentionally, keep extensions explicit in relative ESM imports, and know interop limits.

## Key points to watch

@use cards

- :network: Static imports: ESM enables tree-shaking in bundlers
- :save: Top-level await: Supported natively in ES modules
- :file-text: Explicit paths: Relative imports include .js extensions

@say Static imports, ESM enables tree-shaking in bundlers
@say Top-level await, Supported natively in ES modules
@say Explicit paths, Relative imports include .js extensions

## Practical example

@use code

```json
{
  "type": "module",
  "exports": { ".": "./dist/index.js" }
}
```

@say Avoid require/import errors in modern Node.js projects

## Rollout checklist

@use checklist

- [x] Static imports verified in staging
- [ ] Top-level await verified in staging
- [ ] Explicit paths verified in staging

@say Confirm static imports and top-level await before shipping.
