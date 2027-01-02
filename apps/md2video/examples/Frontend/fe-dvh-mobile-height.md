---
app: md2video
version: 1
title: Fix Mobile 100vh Cutoff with 100dvh
format: square
theme: light
accent: "#13a05e"
transition: cut
voice: bf_emma
music: none
---

# Fix Mobile 100vh Cutoff with 100dvh

@use title

Stop iOS/Android address bars hiding bottom buttons

@say Replace 100vh with 100dvh (dynamic viewport height) on full-screen app shells and modals.

## Practical example

@use diff

```diff
-.shell { min-height: 100vh; }
+.shell { min-height: 100dvh; }
```

@say Stop iOS/Android address bars hiding bottom buttons

## Step by step

@use steps

1. Tracks toolbar: Baseline current behavior first.
2. Zero clipped CTA: Make the smallest safe change.
3. Fallback ready: Monitor after rollout.

@say Start by checking tracks toolbar.
@say Apply zero clipped cta carefully.
@say Finish with fallback ready and watch metrics.

## Remember this

@use cards

- :check: Tracks toolbar: Adjusts smoothly as URL bar hides
- :circle-check: Zero clipped CTA: Bottom actions stay reachable
- :layers: Fallback ready: Supported across all modern browsers

@say Tracks toolbar, Adjusts smoothly as URL bar hides
@say Zero clipped CTA, Bottom actions stay reachable
@say Fallback ready, Supported across all modern browsers
