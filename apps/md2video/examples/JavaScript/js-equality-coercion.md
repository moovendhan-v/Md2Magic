---
app: md2video
version: 1
title: Why === Always Beats == in JS
format: tall
theme: light
accent: "#a2bb2a"
transition: push
voice: bf_emma
music: none
---

# Why === Always Beats == in JS

@use title

Avoid surprising implicit type coercion bugs

@say Stick to strict equality (===) and handle explicit conversions clearly at input boundaries.

## Why it matters

@use cards

- :eye: Explicit parse: Convert strings with Number() intentionally
- :tag: Handle NaN: Use Number.isNaN() not global isNaN()
- :database: Single exception: v == null checks both null and undefined

@say Explicit parse, Convert strings with Number() intentionally
@say Handle NaN, Use Number.isNaN() not global isNaN()
@say Single exception, v == null checks both null and undefined

## Quick snippet

@use code

```js
0 == ""      // true (trap!)
0 === ""     // false (clear)
```

@say Stick to strict equality (===) and handle explicit conversions clearly at input boundaries.

## The takeaway

@use words

Avoid surprising implicit type coercion bugs

@say Keep why === always beats == in js simple, repeatable, and verified in CI.
