---
app: md2video
version: 1
title: ?? vs || Default Values
format: wide
theme: light
accent: "#b39b1e"
transition: wipe
voice: bf_emma
music: none
---

# ?? vs || Default Values

@use title

Keep valid 0, false, and empty strings intact

@say Use nullish coalescing (??) so defaults trigger only for null or undefined, never falsy values.

## Key points to watch

@use cards

- :file-text: || trap: 0 || 10 silently becomes 10
- :activity: ?? safe: Only null and undefined fall back
- :check: Pair ?.: Optional chaining avoids nested if-guards

@say || trap, 0 || 10 silently becomes 10
@say ?? safe, Only null and undefined fall back
@say Pair ?., Optional chaining avoids nested if-guards

## Practical example

@use code

```js
const port = envPort ?? 3000;
const count = inputCount ?? 10;
```

@say Keep valid 0, false, and empty strings intact

## Rollout checklist

@use checklist

- [x] || trap verified in staging
- [ ] ?? safe verified in staging
- [ ] Pair ?. verified in staging

@say Confirm || trap and ?? safe before shipping.
