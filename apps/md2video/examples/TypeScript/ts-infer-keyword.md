---
app: md2video
version: 1
title: Extract Inner Types with infer
format: square
theme: dark
accent: "#384bdc"
transition: circle
voice: am_michael
music: none
---

# Extract Inner Types with infer

@use title

Unwrap Promise, Array, and function return types cleanly

@say Use conditional types with infer to inspect nested generic shapes automatically.

## Practical example

@use code

```ts
type Unwrap<T> = T extends Promise<infer U> ? U : T;
```

@say Unwrap Promise, Array, and function return types cleanly

## Step by step

@use steps

1. Built-in power: Baseline current behavior first.
2. Use sparingly: Make the smallest safe change.
3. Test types: Monitor after rollout.

@say Start by checking built-in power.
@say Apply use sparingly carefully.
@say Finish with test types and watch metrics.

## Remember this

@use cards

- :server: Built-in power: Powers Awaited and ReturnType
- :network: Use sparingly: Keep public API types readable
- :save: Test types: Assert complex helpers with expectTypeOf

@say Built-in power, Powers Awaited and ReturnType
@say Use sparingly, Keep public API types readable
@say Test types, Assert complex helpers with expectTypeOf
