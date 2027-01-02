---
app: md2video
version: 1
title: Simplify Polymorphic APIs with Overloads
format: wide
theme: dark
accent: "#755ad8"
transition: wipe
voice: am_michael
music: none
---

# Simplify Polymorphic APIs with Overloads

@use title

Give callers exact return types based on input flags

@say Use concise overload signatures or discriminated options objects instead of giant union returns.

## Key points to watch

@use cards

- :gauge: Exact return: Skip manual as casts at call sites
- :clock: Keep small: Prefer options object over many overloads
- :refresh-cw: Implementation hidden: Callers see only public overloads

@say Exact return, Skip manual as casts at call sites
@say Keep small, Prefer options object over many overloads
@say Implementation hidden, Callers see only public overloads

## Practical example

@use code

```ts
function parse(input: string, raw: true): string;
function parse(input: string, raw?: false): object;
function parse(input: string, raw = false) { return raw ? input : JSON.parse(input); }
```

@say Give callers exact return types based on input flags

## Rollout checklist

@use checklist

- [x] Exact return verified in staging
- [ ] Keep small verified in staging
- [ ] Implementation hidden verified in staging

@say Confirm exact return and keep small before shipping.
