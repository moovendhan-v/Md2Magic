---
app: md2video
version: 1
format: wide
theme: dark
accent: "#415bd6"
transition: wipe
voice: am_michael
music: none
---

# The missing zero

@use title

A JavaScript debugging walk-through

@say Our timer waits five seconds, even when we ask it to start right away. Let's follow the zero.

## Reproduce it

@use code

```js timer.js
function delay(seconds) {
  return seconds || 5
}

console.log(delay(0))  // 5
```

@say We pass in zero. The function checks whether that value is truthy. Zero fails the check.

## What counts as missing?

@use compare

| Input | Current | Wanted |
| --- | --- | --- |
| undefined | 5 | 5 |
| 0 | 5 | 0 |
| 2 | 2 | 2 |

@say A missing value should use the default.
@say Zero is a perfectly good delay. We want to keep it.
@say Two seconds already works.

## Change the fallback

@use diff

```diff timer.js
 function delay(seconds) {
-  return seconds || 5
+  return seconds ?? 5
 }
```

@say Replace the two vertical bars with two question marks.
@say The new operator picks the default only for null or undefined.

## Keep the edge case

@use code

```js timer.js
console.assert(delay() === 5)
console.assert(delay(null) === 5)
console.assert(delay(0) === 0)
console.assert(delay(2) === 2)
```

@say Put these checks below the function. Now a failing assertion will tell us if zero disappears again.

## Before choosing a default

@use words

Could zero be a real answer?

@say Ask the same question about false and the empty string. Which values should your function keep?
