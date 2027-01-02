---
app: md2video
version: 1
title: Group Arrays Cleanly with Object.groupBy
format: wide
theme: light
accent: "#16a76c"
transition: dip
voice: bm_george
music: none
---

# Group Arrays Cleanly with Object.groupBy

@use title

Replace verbose reduce grouping boilerplate with one call

@say Group records by category or status cleanly using built-in Object.groupBy or Map.groupBy.

## Key points to watch

@use cards

- :clock: Readable: Self-documenting one-liner
- :refresh-cw: Safe prototype: Returns null-prototype object
- :eye: Map variant: Use Map.groupBy for non-string keys

@say Readable, Self-documenting one-liner
@say Safe prototype, Returns null-prototype object
@say Map variant, Use Map.groupBy for non-string keys

## Practical example

@use code

```js
const byStatus = Object.groupBy(orders, (o) => o.status);
```

@say Replace verbose reduce grouping boilerplate with one call

## Rollout checklist

@use checklist

- [x] Readable verified in staging
- [ ] Safe prototype verified in staging
- [ ] Map variant verified in staging

@say Confirm readable and safe prototype before shipping.
