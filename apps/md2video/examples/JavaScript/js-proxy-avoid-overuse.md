---
app: md2video
version: 1
title: Keep Hot Paths Free of Heavy Proxy Magic
format: tall
theme: dark
accent: "#2245d3"
transition: push
voice: af_heart
music: none
---

# Keep Hot Paths Free of Heavy Proxy Magic

@use title

Know when Proxy helps debugging vs hurting perf

@say Reserve Proxy for small framework abstractions and avoid wrapping tight loops or giant datasets.

## Why it matters

@use cards

- :circle-check: Hidden magic: Harder to trace property access in debuggers
- :layers: Per-read overhead: Slower than plain objects in hot loops
- :gauge: Simpler choice: Use Object.freeze or TS readonly first

@say Hidden magic, Harder to trace property access in debuggers
@say Per-read overhead, Slower than plain objects in hot loops
@say Simpler choice, Use Object.freeze or TS readonly first

## Quick snippet

@use code

```js
// Good: tiny readonly guard in dev tests
const ro = new Proxy(cfg, { set() { throw new Error("Readonly"); } });
```

@say Reserve Proxy for small framework abstractions and avoid wrapping tight loops or giant datasets.

## The takeaway

@use words

Know when Proxy helps debugging vs hurting perf

@say Keep keep hot paths free of heavy proxy magic simple, repeatable, and verified in CI.
