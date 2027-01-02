---
app: md2video
version: 1
title: Process Huge Sequences with Generators
format: square
theme: dark
accent: "#e29e28"
transition: cut
voice: af_heart
music: none
---

# Process Huge Sequences with Generators

@use title

Yield items lazily instead of buffering millions in RAM

@say Use generator functions and async generators to stream paginated or large datasets cleanly.

## Practical example

@use code

```js
async function* pages(url) {
  while (url) { const res = await fetch(url); const d = await res.json(); yield* d.items; url = d.next; }
}
```

@say Yield items lazily instead of buffering millions in RAM

## Step by step

@use steps

1. Low memory: Baseline current behavior first.
2. Break early: Make the smallest safe change.
3. Composable: Monitor after rollout.

@say Start by checking low memory.
@say Apply break early carefully.
@say Finish with composable and watch metrics.

## Remember this

@use cards

- :save: Low memory: Processes one item or page at a time
- :file-text: Break early: Stops fetching immediately on break
- :activity: Composable: Chain cleanly with for await...of

@say Low memory, Processes one item or page at a time
@say Break early, Stops fetching immediately on break
@say Composable, Chain cleanly with for await...of
