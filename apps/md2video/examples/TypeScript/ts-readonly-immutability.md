---
app: md2video
version: 1
title: Prevent Accidental Mutations with readonly
format: square
theme: dark
accent: "#d71d62"
transition: slide
voice: af_heart
music: none
---

# Prevent Accidental Mutations with readonly

@use title

Signal pure helper functions using readonly arrays

@say Mark function input arrays and objects readonly so helpers never mutate caller state unexpectedly.

## Practical example

@use code

```ts
function total(items: readonly { cents: number }[]) {
  return items.reduce((sum, i) => sum + i.cents, 0);
}
```

@say Signal pure helper functions using readonly arrays

## Step by step

@use steps

1. Clear intent: Baseline current behavior first.
2. Subtyping works: Make the smallest safe change.
3. Catches push bug: Monitor after rollout.

@say Start by checking clear intent.
@say Apply subtyping works carefully.
@say Finish with catches push bug and watch metrics.

## Remember this

@use cards

- :circle-check: Clear intent: Callers know inputs stay untouched
- :layers: Subtyping works: Regular arrays pass cleanly
- :gauge: Catches push bug: Blocks items.sort() in place

@say Clear intent, Callers know inputs stay untouched
@say Subtyping works, Regular arrays pass cleanly
@say Catches push bug, Blocks items.sort() in place
