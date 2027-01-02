---
app: md2video
version: 1
title: Find Weak Tests with Mutation Testing
format: tall
theme: dark
accent: "#46db24"
transition: fade
voice: af_heart
music: none
---

# Find Weak Tests with Mutation Testing

@use title

Check whether your tests actually catch introduced bugs

@say Run Stryker or mutmut occasionally on critical logic to spot assertions that pass unconditionally.

## Why it matters

@use cards

- :activity: Line coverage lies: 100% covered can assert nothing
- :check: High signal: Focus on billing, auth, and pricing math
- :circle-check: Spot dead code: Equivalent mutants expose clutter

@say Line coverage lies, 100% covered can assert nothing
@say High signal, Focus on billing, auth, and pricing math
@say Spot dead code, Equivalent mutants expose clutter

## Quick snippet

@use terminal

```console
$ npx stryker run
```

@say Run Stryker or mutmut occasionally on critical logic to spot assertions that pass unconditionally.

## The takeaway

@use words

Check whether your tests actually catch introduced bugs

@say Keep find weak tests with mutation testing simple, repeatable, and verified in CI.
