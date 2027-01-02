---
app: md2video
version: 1
title: Focus Coverage on Critical Paths
format: square
theme: dark
accent: "#47d75c"
transition: cut
voice: af_heart
music: none
---

# Focus Coverage on Critical Paths

@use title

Stop chasing 100% coverage on trivial getters

@say Track branch coverage on payments, auth, permissions, and core algorithms instead of vanity metrics.

## Practical example

@use code

```text
High priority: auth, billing, permissions, state machines
Low value:     getters, generated DTOs, static copy
```

@say Stop chasing 100% coverage on trivial getters

## Step by step

@use steps

1. Better tests: Baseline current behavior first.
2. Risk-driven: Make the smallest safe change.
3. Review diffs: Monitor after rollout.

@say Start by checking better tests.
@say Apply risk-driven carefully.
@say Finish with review diffs and watch metrics.

## Remember this

@use cards

- :tag: Better tests: Meaningful assertions beat dummy hits
- :database: Risk-driven: Protect what costs money if broken
- :server: Review diffs: Check changed lines are tested

@say Better tests, Meaningful assertions beat dummy hits
@say Risk-driven, Protect what costs money if broken
@say Review diffs, Check changed lines are tested
