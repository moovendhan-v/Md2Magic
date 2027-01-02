---
app: md2video
version: 1
title: Stop Long URLs Breaking Mobile Layouts
format: tall
theme: light
accent: "#5b9810"
transition: fade
voice: bm_george
music: none
---

# Stop Long URLs Breaking Mobile Layouts

@use title

Apply min-w-0 and overflow-wrap anywhere on flex cards

@say Fix horizontal overflow caused by long tokens, code paths, or URLs inside narrow flex/grid items.

## Why it matters

@use cards

- :network: Classic flex bug: Default min-width is auto
- :save: Zero h-scroll: Keeps mobile viewports locked clean
- :file-text: Great for logs: Wraps long hashes and URLs cleanly

@say Classic flex bug, Default min-width is auto
@say Zero h-scroll, Keeps mobile viewports locked clean
@say Great for logs, Wraps long hashes and URLs cleanly

## Quick snippet

@use code

```css
.card { min-width: 0; overflow-wrap: anywhere; }
```

@say Fix horizontal overflow caused by long tokens, code paths, or URLs inside narrow flex/grid items.

## The takeaway

@use words

Apply min-w-0 and overflow-wrap anywhere on flex cards

@say Keep stop long urls breaking mobile layouts simple, repeatable, and verified in CI.
