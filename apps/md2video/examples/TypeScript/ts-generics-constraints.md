---
app: md2video
version: 1
title: Constrain Generics with extends
format: wide
theme: light
accent: "#56b017"
transition: wipe
voice: bm_george
music: none
---

# Constrain Generics with extends

@use title

Keep reusable helpers flexible without losing autocomplete

@say Add extends constraints to generic parameters so functions safely access required properties.

## Key points to watch

@use cards

- :database: Clear errors: Tells callers exactly what is missing
- :server: Preserves subtype: Avoid widening return types
- :network: Minimal bounds: Require only the properties you read

@say Clear errors, Tells callers exactly what is missing
@say Preserves subtype, Avoid widening return types
@say Minimal bounds, Require only the properties you read

## Practical example

@use code

```ts
function pluckId<T extends { id: string }>(items: T[]) {
  return items.map((i) => i.id);
}
```

@say Keep reusable helpers flexible without losing autocomplete

## Rollout checklist

@use checklist

- [x] Clear errors verified in staging
- [ ] Preserves subtype verified in staging
- [ ] Minimal bounds verified in staging

@say Confirm clear errors and preserves subtype before shipping.
