---
app: md2video
version: 1
title: Always Write the Failing Test First on Bugs
format: square
theme: dark
accent: "#df6616"
transition: slide
voice: am_michael
music: none
---

# Always Write the Failing Test First on Bugs

@use title

Prove your bug fix actually reproduces and solves the issue

@say Reproduce the reported bug in an automated test, watch it fail, then apply the minimal fix.

## Practical example

@use code

```text
1. Write failing test reproducing exact bug
2. Confirm red failure matches report
3. Fix code until green
4. Never delete test
```

@say Prove your bug fix actually reproduces and solves the issue

## Step by step

@use steps

1. Permanent guard: Baseline current behavior first.
2. Smaller fix: Make the smallest safe change.
3. Clear PR review: Monitor after rollout.

@say Start by checking permanent guard.
@say Apply smaller fix carefully.
@say Finish with clear pr review and watch metrics.

## Remember this

@use cards

- :circle-check: Permanent guard: Exact bug never sneaks back
- :layers: Smaller fix: Forces understanding real root cause
- :gauge: Clear PR review: Reviewers see proof immediately

@say Permanent guard, Exact bug never sneaks back
@say Smaller fix, Forces understanding real root cause
@say Clear PR review, Reviewers see proof immediately
