---
app: md2video
version: 1
title: Exhaustive Switch Checks with never
format: square
theme: light
accent: "#7fa50d"
transition: circle
voice: bm_george
music: none
---

# Exhaustive Switch Checks with never

@use title

Make the compiler flag unhandled union cases instantly

@say Add a never check in default branches so adding a new enum member lights up every missing handler.

## Practical example

@use code

```ts
default: {
  const _exhaustive: never = state;
  throw new Error(String(_exhaustive));
}
```

@say Make the compiler flag unhandled union cases instantly

## Step by step

@use steps

1. Zero runtime bugs: Baseline current behavior first.
2. Self-updating: Make the smallest safe change.
3. Pairs with unions: Monitor after rollout.

@say Start by checking zero runtime bugs.
@say Apply self-updating carefully.
@say Finish with pairs with unions and watch metrics.

## Remember this

@use cards

- :check: Zero runtime bugs: Missing case fails build immediately
- :circle-check: Self-updating: Adding a new variant finds all callers
- :layers: Pairs with unions: Essential for Redux/state machines

@say Zero runtime bugs, Missing case fails build immediately
@say Self-updating, Adding a new variant finds all callers
@say Pairs with unions, Essential for Redux/state machines
