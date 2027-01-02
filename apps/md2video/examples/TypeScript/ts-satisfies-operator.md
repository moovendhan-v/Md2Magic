---
app: md2video
version: 1
title: Keep Literal Types with satisfies
format: tall
theme: dark
accent: "#1b72da"
transition: zoom
voice: am_michael
music: none
---

# Keep Literal Types with satisfies

@use title

Validate an object shape without widening its exact keys

@say Use satisfies instead of explicit type annotations to preserve autocomplete and literal inference.

## Why it matters

@use cards

- :circle-check: Keeps narrow type: routes.home stays '/' not string
- :layers: Catches typos: Extra or wrong value types still fail
- :gauge: Cleaner configs: Ideal for theme maps and palettes

@say Keeps narrow type, routes.home stays '/' not string
@say Catches typos, Extra or wrong value types still fail
@say Cleaner configs, Ideal for theme maps and palettes

## Quick snippet

@use code

```ts
const routes = {
  home: "/",
  about: "/about",
} satisfies Record<string, string>;
```

@say Use satisfies instead of explicit type annotations to preserve autocomplete and literal inference.

## The takeaway

@use words

Validate an object shape without widening its exact keys

@say Keep keep literal types with satisfies simple, repeatable, and verified in CI.
