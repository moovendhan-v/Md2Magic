---
app: md2video
version: 1
title: Respect prefers-reduced-motion in CSS
format: tall
theme: light
accent: "#2028b1"
transition: zoom
voice: bm_george
music: none
---

# Respect prefers-reduced-motion in CSS

@use title

Make animations accessible for motion-sensitive users

@say Disable jarring parallax and bounce effects automatically when users enable reduced motion.

## Why it matters

@use cards

- :file-text: Instant empathy: Honors OS accessibility preference
- :activity: Subtle fades ok: Avoid big slides, zooms, and flashing
- :check: JS check: Read matchMedia before starting loops

@say Instant empathy, Honors OS accessibility preference
@say Subtle fades ok, Avoid big slides, zooms, and flashing
@say JS check, Read matchMedia before starting loops

## Quick snippet

@use code

```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { animation-duration: 0.01ms !important; transition-duration: 0.01ms !important; }
}
```

@say Disable jarring parallax and bounce effects automatically when users enable reduced motion.

## The takeaway

@use words

Make animations accessible for motion-sensitive users

@say Keep respect prefers-reduced-motion in css simple, repeatable, and verified in CI.
