---
app: md2video
version: 1
title: Deep Copy Safely with structuredClone
format: tall
theme: dark
accent: "#8e25e4"
transition: push
voice: am_michael
music: none
---

# Deep Copy Safely with structuredClone

@use title

Replace the lossy JSON.parse(JSON.stringify()) hack

@say Use built-in structuredClone to copy Dates, Maps, Sets, and circular objects accurately.

## Why it matters

@use cards

- :save: Preserves types: Keeps Date, RegExp, Map, and Set intact
- :file-text: Handles cycles: No crash on circular references
- :activity: Note limits: Functions and DOM nodes still cannot clone

@say Preserves types, Keeps Date, RegExp, Map, and Set intact
@say Handles cycles, No crash on circular references
@say Note limits, Functions and DOM nodes still cannot clone

## Quick snippet

@use diff

```diff
-const copy = JSON.parse(JSON.stringify(obj));
+const copy = structuredClone(obj);
```

@say Use built-in structuredClone to copy Dates, Maps, Sets, and circular objects accurately.

## The takeaway

@use words

Replace the lossy JSON.parse(JSON.stringify()) hack

@say Keep deep copy safely with structuredclone simple, repeatable, and verified in CI.
