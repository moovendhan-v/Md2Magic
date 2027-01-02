---
app: md2video
version: 1
title: Avoid Mutable Date Object Pitfalls
format: wide
theme: dark
accent: "#cf30ac"
transition: dip
voice: am_michael
music: none
---

# Avoid Mutable Date Object Pitfalls

@use title

Clone Dates before mutating with setDate or setHours

@say JavaScript Date mutates in place — copy timestamps carefully or adopt modern immutable date libraries.

## Key points to watch

@use cards

- :activity: Mutation trap: setDate edits caller's original Date
- :check: 0-indexed month: 0 is January, 11 is December
- :circle-check: ISO safe: Always exchange UTC ISO strings across APIs

@say Mutation trap, setDate edits caller's original Date
@say 0-indexed month, 0 is January, 11 is December
@say ISO safe, Always exchange UTC ISO strings across APIs

## Practical example

@use code

```js
const next = new Date(date.getTime());
next.setDate(next.getDate() + 1);
```

@say Clone Dates before mutating with setDate or setHours

## Rollout checklist

@use checklist

- [x] Mutation trap verified in staging
- [ ] 0-indexed month verified in staging
- [ ] ISO safe verified in staging

@say Confirm mutation trap and 0-indexed month before shipping.
