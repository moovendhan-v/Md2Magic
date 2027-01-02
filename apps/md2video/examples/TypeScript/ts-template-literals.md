---
app: md2video
version: 1
title: Type Event Names with Template Literals
format: tall
theme: light
accent: "#89311f"
transition: zoom
voice: bf_emma
music: none
---

# Type Event Names with Template Literals

@use title

Catch typoed route paths and CSS tokens at compile time

@say Combine string literal unions to restrict prefixes, suffixes, and dot-separated event keys.

## Why it matters

@use cards

- :network: Instant autocomplete: Editors list every valid event
- :save: Small unions: Avoid giant combinatorial explosions
- :file-text: Zero overhead: Pure compile-time safety

@say Instant autocomplete, Editors list every valid event
@say Small unions, Avoid giant combinatorial explosions
@say Zero overhead, Pure compile-time safety

## Quick snippet

@use code

```ts
type EventName = `${"order" | "user"}.${"created" | "deleted"}`;
```

@say Combine string literal unions to restrict prefixes, suffixes, and dot-separated event keys.

## The takeaway

@use words

Catch typoed route paths and CSS tokens at compile time

@say Keep type event names with template literals simple, repeatable, and verified in CI.
