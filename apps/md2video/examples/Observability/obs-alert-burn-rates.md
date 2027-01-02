---
app: md2video
version: 1
title: Page on Fast SLO Burn Rates
format: square
theme: light
accent: "#2a26c0"
transition: cut
voice: bf_emma
music: none
---

# Page on Fast SLO Burn Rates

@use title

Catch sudden outages quickly without noisy short spikes

@say Combine short and long rolling windows so pages fire only when error budget is draining fast.

## Practical example

@use code

```text
Fast burn: 2% of 30d budget gone in 1 hour -> page now
Slow burn: 10% gone in 3 days -> create ticket
```

@say Catch sudden outages quickly without noisy short spikes

## Step by step

@use steps

1. Low false positives: Baseline current behavior first.
2. Catches real trends: Make the smallest safe change.
3. Tied to users: Monitor after rollout.

@say Start by checking low false positives.
@say Apply catches real trends carefully.
@say Finish with tied to users and watch metrics.

## Remember this

@use cards

- :eye: Low false positives: Filters brief 30-second blips
- :tag: Catches real trends: Spots gradual leaks before blowout
- :database: Tied to users: Directly reflects SLO impact

@say Low false positives, Filters brief 30-second blips
@say Catches real trends, Spots gradual leaks before blowout
@say Tied to users, Directly reflects SLO impact
