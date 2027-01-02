---
app: md2video
version: 1
title: Build Cross-Platform Paths Safely
format: tall
theme: light
accent: "#984a10"
transition: push
voice: bm_george
music: none
---

# Build Cross-Platform Paths Safely

@use title

Never glue file paths with string slashes or backslashes

@say Use path.join and path.resolve so code works cleanly on Linux containers, macOS, and Windows.

## Why it matters

@use cards

- :network: import.meta.dirname: Clean ESM replacement for __dirname
- :save: Handles separators: Zero hardcoded slash bugs
- :file-text: Traversal check: Verify resolved path stays inside root

@say import.meta.dirname, Clean ESM replacement for __dirname
@say Handles separators, Zero hardcoded slash bugs
@say Traversal check, Verify resolved path stays inside root

## Quick snippet

@use code

```ts
import path from "node:path";
const cfg = path.join(import.meta.dirname, "config.json");
```

@say Use path.join and path.resolve so code works cleanly on Linux containers, macOS, and Windows.

## The takeaway

@use words

Never glue file paths with string slashes or backslashes

@say Keep build cross-platform paths safely simple, repeatable, and verified in CI.
