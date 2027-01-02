---
app: md2video
version: 1
title: Use <button> Instead of Clickable <div>
format: tall
theme: dark
accent: "#e9a249"
transition: zoom
voice: am_michael
music: none
---

# Use <button> Instead of Clickable <div>

@use title

Give keyboard and screen-reader users full support free

@say Native buttons include Enter/Space handling, focus rings, and proper ARIA roles automatically.

## Why it matters

@use cards

- :gauge: Always set type: Prevent accidental form submits
- :clock: Focus visible: Style keyboard outlines cleanly
- :refresh-cw: Label icons: Add aria-label on icon-only buttons

@say Always set type, Prevent accidental form submits
@say Focus visible, Style keyboard outlines cleanly
@say Label icons, Add aria-label on icon-only buttons

## Quick snippet

@use diff

```diff
-<div onClick={open}>Open</div>
+<button type="button" onClick={open}>Open</button>
```

@say Native buttons include Enter/Space handling, focus rings, and proper ARIA roles automatically.

## The takeaway

@use words

Give keyboard and screen-reader users full support free

@say Keep use <button> instead of clickable <div> simple, repeatable, and verified in CI.
