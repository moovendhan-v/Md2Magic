---
app: md2video
version: 1
title: Design UIs for Eventual Consistency
format: wide
theme: light
accent: "#450fa3"
transition: sheet
voice: bf_emma
music: none
---

# Design UIs for Eventual Consistency

@use title

Show clear pending states when updates propagate async

@say Accept brief sync lag on search, feeds, and emails while keeping financial writes strictly atomic.

## Key points to watch

@use cards

- :check: Match stakes: Strong where money/auth matter
- :circle-check: Clear UX: Show 'Processing...' immediately
- :layers: Reconcile jobs: Periodic check heals rare drift

@say Match stakes, Strong where money/auth matter
@say Clear UX, Show 'Processing...' immediately
@say Reconcile jobs, Periodic check heals rare drift

## Practical example

@use code

```text
Payment write: strong consistency (ACID)
Search index:  eventual consistency (async queue)
```

@say Show clear pending states when updates propagate async

## Rollout checklist

@use checklist

- [x] Match stakes verified in staging
- [ ] Clear UX verified in staging
- [ ] Reconcile jobs verified in staging

@say Confirm match stakes and clear ux before shipping.
