---
app: md2video
version: 1
title: Always Return ISO 8601 UTC Dates
format: square
theme: light
accent: "#6916bb"
transition: slide
voice: bf_emma
music: none
---

# Always Return ISO 8601 UTC Dates

@use title

Eliminate ambiguous MM/DD vs DD/MM parsing bugs

@say Emit standard ISO 8601 strings ending in Z for every timestamp across API responses.

## Practical example

@use code

```json
{ "createdAt": "2026-11-01T14:30:00Z" }
```

@say Eliminate ambiguous MM/DD vs DD/MM parsing bugs

## Step by step

@use steps

1. Unambiguous: Baseline current behavior first.
2. UTC on wire: Make the smallest safe change.
3. Sortable text: Monitor after rollout.

@say Start by checking unambiguous.
@say Apply utc on wire carefully.
@say Finish with sortable text and watch metrics.

## Remember this

@use cards

- :file-text: Unambiguous: Every language parses ISO 8601 natively
- :activity: UTC on wire: Convert to user locale only in UI
- :check: Sortable text: Chronological order matches string sort

@say Unambiguous, Every language parses ISO 8601 natively
@say UTC on wire, Convert to user locale only in UI
@say Sortable text, Chronological order matches string sort
