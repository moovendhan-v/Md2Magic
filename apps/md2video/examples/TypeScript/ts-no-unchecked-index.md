---
app: md2video
version: 1
title: Guard Dictionary Lookups Safely
format: tall
theme: dark
accent: "#ccd42b"
transition: fade
voice: am_michael
music: none
---

# Guard Dictionary Lookups Safely

@use title

Stop undefined crashes on obj[key] with TypeScript

@say Enable noUncheckedIndexedAccess so indexing objects and arrays always forces a missing-value check.

## Why it matters

@use cards

- :activity: Real runtime truth: JS lookups can always miss
- :check: Finds latent bugs: Catches unchecked arr[0].name
- :circle-check: Use Map: Even cleaner for dynamic user keys

@say Real runtime truth, JS lookups can always miss
@say Finds latent bugs, Catches unchecked arr[0].name
@say Use Map, Even cleaner for dynamic user keys

## Quick snippet

@use code

```ts
const count = counts[key];
if (count === undefined) return 0;
return count + 1;
```

@say Enable noUncheckedIndexedAccess so indexing objects and arrays always forces a missing-value check.

## The takeaway

@use words

Stop undefined crashes on obj[key] with TypeScript

@say Keep guard dictionary lookups safely simple, repeatable, and verified in CI.
