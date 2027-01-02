---
app: md2video
version: 1
title: Use toSorted, toReversed, and with
format: tall
theme: dark
accent: "#ef7743"
transition: fade
voice: af_heart
music: none
---

# Use toSorted, toReversed, and with

@use title

Update arrays cleanly without mutating original state

@say Prefer ES2023 non-mutating array helpers so shared state stays predictable everywhere.

## Why it matters

@use cards

- :gauge: Zero side effect: Original array remains unchanged
- :clock: React friendly: Triggers clean re-renders safely
- :refresh-cw: Cleaner code: No manual [...items].sort() copy needed

@say Zero side effect, Original array remains unchanged
@say React friendly, Triggers clean re-renders safely
@say Cleaner code, No manual [...items].sort() copy needed

## Quick snippet

@use diff

```diff
-const sorted = items.sort((a, b) => a - b);
+const sorted = items.toSorted((a, b) => a - b);
```

@say Prefer ES2023 non-mutating array helpers so shared state stays predictable everywhere.

## The takeaway

@use words

Update arrays cleanly without mutating original state

@say Keep use tosorted, toreversed, and with simple, repeatable, and verified in CI.
