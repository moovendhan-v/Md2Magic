---
app: md2video
version: 1
title: TypeScript Discriminated Unions
format: wide
theme: dark
accent: "#d029d6"
transition: wipe
voice: af_heart
music: none
---

# TypeScript Discriminated Unions

@use title

Model impossible states out of your app with tagged unions

@say Replace messy optional boolean flags with one tagged union type TypeScript narrows automatically.

## Key points to watch

@use cards

- :activity: No invalid combos: Never loading and error together
- :check: Auto narrowing: Checking status unlocks exact fields
- :circle-check: Refactor safe: Compiler catches missing branches

@say No invalid combos, Never loading and error together
@say Auto narrowing, Checking status unlocks exact fields
@say Refactor safe, Compiler catches missing branches

## Practical example

@use code

```ts
type State =
  | { status: "loading" }
  | { status: "ok"; data: User }
  | { status: "error"; message: string };
```

@say Model impossible states out of your app with tagged unions

## Rollout checklist

@use checklist

- [x] No invalid combos verified in staging
- [ ] Auto narrowing verified in staging
- [ ] Refactor safe verified in staging

@say Confirm no invalid combos and auto narrowing before shipping.
