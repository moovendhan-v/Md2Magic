---
app: md2video
version: 1
title: Build Query Strings with URLSearchParams
format: square
theme: light
accent: "#58a013"
transition: slide
voice: bf_emma
music: none
---

# Build Query Strings with URLSearchParams

@use title

Stop breaking URLs with manual string concatenation

@say Use URL and URLSearchParams so spaces, symbols, and unicode encode accurately every time.

## Practical example

@use code

```js
const u = new URL("https://api.example.com/search");
u.searchParams.set("q", "aws & lambda");
```

@say Stop breaking URLs with manual string concatenation

## Step by step

@use steps

1. Safe encoding: Baseline current behavior first.
2. Parse cleanly: Make the smallest safe change.
3. No double ?: Monitor after rollout.

@say Start by checking safe encoding.
@say Apply parse cleanly carefully.
@say Finish with no double ? and watch metrics.

## Remember this

@use cards

- :check: Safe encoding: Handles &, =, ?, and emojis automatically
- :circle-check: Parse cleanly: Read params back without regexes
- :layers: No double ?: Clean query assembly always

@say Safe encoding, Handles &, =, ?, and emojis automatically
@say Parse cleanly, Read params back without regexes
@say No double ?, Clean query assembly always
