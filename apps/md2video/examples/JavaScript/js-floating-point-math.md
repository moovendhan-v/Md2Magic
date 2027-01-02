---
app: md2video
version: 1
title: Why 0.1 + 0.2 !== 0.3 in JS
format: square
theme: light
accent: "#ac1b3e"
transition: circle
voice: bm_george
music: none
---

# Why 0.1 + 0.2 !== 0.3 in JS

@use title

Handle decimals safely with integer cents or rounding

@say IEEE 754 binary floats cannot represent tenths exactly — keep money and totals in integers.

## Practical example

@use code

```js
0.1 + 0.2 === 0.3 // false
(10 + 20) === 30  // true (cents)
```

@say Handle decimals safely with integer cents or rounding

## Step by step

@use steps

1. Exact cents: Baseline current behavior first.
2. Display format: Make the smallest safe change.
3. Compare delta: Monitor after rollout.

@say Start by checking exact cents.
@say Apply display format carefully.
@say Finish with compare delta and watch metrics.

## Remember this

@use cards

- :database: Exact cents: Store currency as smallest integer unit
- :server: Display format: Divide by 100 only when rendering
- :network: Compare delta: Use Number.EPSILON for scientific floats

@say Exact cents, Store currency as smallest integer unit
@say Display format, Divide by 100 only when rendering
@say Compare delta, Use Number.EPSILON for scientific floats
