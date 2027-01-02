---
app: md2video
version: 1
title: Lazy-Load & Animate with IntersectionObserver
format: square
theme: light
accent: "#4811d4"
transition: circle
voice: bm_george
music: none
---

# Lazy-Load & Animate with IntersectionObserver

@use title

Replace heavy scroll listeners with browser-native observers

@say Trigger lazy images or reveal effects cleanly without firing math on every scroll pixel.

## Practical example

@use code

```js
const io = new IntersectionObserver((entries) => {
  for (const e of entries) if (e.isIntersecting) reveal(e.target);
});
```

@say Replace heavy scroll listeners with browser-native observers

## Step by step

@use steps

1. Off main thread: Baseline current behavior first.
2. One-shot unobserve: Make the smallest safe change.
3. Thresholds: Monitor after rollout.

@say Start by checking off main thread.
@say Apply one-shot unobserve carefully.
@say Finish with thresholds and watch metrics.

## Remember this

@use cards

- :eye: Off main thread: Much smoother 60fps scrolling
- :tag: One-shot unobserve: Stop watching once element appears
- :database: Thresholds: Tune rootMargin to load slightly ahead

@say Off main thread, Much smoother 60fps scrolling
@say One-shot unobserve, Stop watching once element appears
@say Thresholds, Tune rootMargin to load slightly ahead
