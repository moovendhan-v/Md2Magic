---
app: md2video
version: 1
title: Cancel Stale Requests with AbortController
format: square
theme: light
accent: "#0d9c31"
transition: slide
voice: bm_george
music: none
---

# Cancel Stale Requests with AbortController

@use title

Stop race conditions in search-as-you-type UIs

@say Pass AbortController.signal to fetch so outdated responses cancel cleanly instead of overwriting new state.

## Practical example

@use code

```js
const ctrl = new AbortController();
fetch("/search?q=" + q, { signal: ctrl.signal });
ctrl.abort();
```

@say Stop race conditions in search-as-you-type UIs

## Step by step

@use steps

1. Cleaner state: Baseline current behavior first.
2. Saves data: Make the smallest safe change.
3. Cleanup hook: Monitor after rollout.

@say Start by checking cleaner state.
@say Apply saves data carefully.
@say Finish with cleanup hook and watch metrics.

## Remember this

@use cards

- :network: Cleaner state: Old slow response never beats new
- :save: Saves data: Drops unneeded in-flight HTTP work
- :file-text: Cleanup hook: Abort inside React useEffect return

@say Cleaner state, Old slow response never beats new
@say Saves data, Drops unneeded in-flight HTTP work
@say Cleanup hook, Abort inside React useEffect return
