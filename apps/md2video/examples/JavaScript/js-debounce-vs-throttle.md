---
app: md2video
version: 1
title: Debounce vs Throttle Event Handlers
format: square
theme: dark
accent: "#cd49df"
transition: slide
voice: am_michael
music: none
---

# Debounce vs Throttle Event Handlers

@use title

Tame rapid scroll, resize, and search input events

@say Debounce waits until typing pauses; throttle fires at most once per interval during continuous motion.

## Practical example

@use code

```js
function debounce(fn, ms) {
  let id;
  return (...args) => { clearTimeout(id); id = setTimeout(() => fn(...args), ms); };
}
```

@say Tame rapid scroll, resize, and search input events

## Step by step

@use steps

1. Debounce: Baseline current behavior first.
2. Throttle: Make the smallest safe change.
3. Cleanup: Monitor after rollout.

@say Start by checking debounce.
@say Apply throttle carefully.
@say Finish with cleanup and watch metrics.

## Remember this

@use cards

- :refresh-cw: Debounce: Search boxes and form auto-save
- :eye: Throttle: Scroll listeners and window resize
- :tag: Cleanup: Clear pending timers on component unmount

@say Debounce, Search boxes and form auto-save
@say Throttle, Scroll listeners and window resize
@say Cleanup, Clear pending timers on component unmount
