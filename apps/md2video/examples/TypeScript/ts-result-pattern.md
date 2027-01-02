---
app: md2video
version: 1
title: Return Explicit Result Types for Errors
format: tall
theme: light
accent: "#2eb922"
transition: push
voice: bm_george
music: none
---

# Return Explicit Result Types for Errors

@use title

Make recoverable failures visible in function signatures

@say Return discriminated ok/error tuples for expected failures instead of throwing hidden exceptions.

## Why it matters

@use cards

- :layers: Honest signatures: Callers see exact failure modes
- :gauge: No try/catch sprawl: Handle errors like normal values
- :clock: Throw bugs only: Keep exceptions for unexpected crashes

@say Honest signatures, Callers see exact failure modes
@say No try/catch sprawl, Handle errors like normal values
@say Throw bugs only, Keep exceptions for unexpected crashes

## Quick snippet

@use code

```ts
type Result<T, E> =
  | { ok: true; value: T }
  | { ok: false; error: E };
```

@say Return discriminated ok/error tuples for expected failures instead of throwing hidden exceptions.

## The takeaway

@use words

Make recoverable failures visible in function signatures

@say Keep return explicit result types for errors simple, repeatable, and verified in CI.
