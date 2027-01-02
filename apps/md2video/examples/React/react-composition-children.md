---
app: md2video
version: 1
title: Avoid Prop Drilling with Composition
format: wide
theme: light
accent: "#c95213"
transition: dip
voice: bf_emma
music: none
---

# Avoid Prop Drilling with Composition

@use title

Pass children directly instead of forwarding ten props

@say Use layout slots and children composition before reaching for global state libraries.

## Key points to watch

@use cards

- :layers: Cleaner trees: Intermediate layouts skip knowing data
- :gauge: Re-render win: Stable children skip unnecessary renders
- :clock: Flexible UI: Easy to swap panels and empty states

@say Cleaner trees, Intermediate layouts skip knowing data
@say Re-render win, Stable children skip unnecessary renders
@say Flexible UI, Easy to swap panels and empty states

## Practical example

@use code

```tsx
<PageShell sidebar={<Filters />} header={<Title />}>
  <OrdersTable />
</PageShell>
```

@say Pass children directly instead of forwarding ten props

## Rollout checklist

@use checklist

- [x] Cleaner trees verified in staging
- [ ] Re-render win verified in staging
- [ ] Flexible UI verified in staging

@say Confirm cleaner trees and re-render win before shipping.
