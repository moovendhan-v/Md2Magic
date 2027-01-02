---
app: md2video
version: 1
title: Keep Keyboard Outlines with :focus-visible
format: square
theme: dark
accent: "#45a9ed"
transition: slide
voice: am_michael
music: none
---

# Keep Keyboard Outlines with :focus-visible

@use title

Hide mouse click rings without breaking keyboard users

@say Never remove outline: none globally — style crisp :focus-visible indicators instead.

## Practical example

@use code

```css
button:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 2px;
}
```

@say Hide mouse click rings without breaking keyboard users

## Step by step

@use steps

1. Keyboard safe: Baseline current behavior first.
2. Clean mouse UI: Make the smallest safe change.
3. High contrast: Monitor after rollout.

@say Start by checking keyboard safe.
@say Apply clean mouse ui carefully.
@say Finish with high contrast and watch metrics.

## Remember this

@use cards

- :gauge: Keyboard safe: Tab users always see active control
- :clock: Clean mouse UI: Clicks skip distracting boxes
- :refresh-cw: High contrast: Ensure outline pops on dark and light

@say Keyboard safe, Tab users always see active control
@say Clean mouse UI, Clicks skip distracting boxes
@say High contrast, Ensure outline pops on dark and light
