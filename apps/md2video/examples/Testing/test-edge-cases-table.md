---
app: md2video
version: 1
title: Cover Edge Cases with Table-Driven Tests
format: tall
theme: light
accent: "#8e871a"
transition: zoom
voice: bm_george
music: none
---

# Cover Edge Cases with Table-Driven Tests

@use title

Test empty, zero, null, and boundary inputs concisely

@say Parametrize one test template across dozens of inputs instead of copy-pasting ten tests.

## Why it matters

@use cards

- :network: Easy to expand: Add one row when fixing a bug
- :save: Crystal clear: Prints exact failing input case
- :file-text: Dry assertions: Consistent coverage across boundaries

@say Easy to expand, Add one row when fixing a bug
@say Crystal clear, Prints exact failing input case
@say Dry assertions, Consistent coverage across boundaries

## Quick snippet

@use code

```ts
test.each([
  [0, 0], [1, 1], [100, 100], [-1, 0],
])("clamp(%i) === %i", (inVal, expected) => {
  expect(clamp(inVal)).toBe(expected);
});
```

@say Parametrize one test template across dozens of inputs instead of copy-pasting ten tests.

## The takeaway

@use words

Test empty, zero, null, and boundary inputs concisely

@say Keep cover edge cases with table-driven tests simple, repeatable, and verified in CI.
