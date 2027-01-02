---
app: md2video
version: 1
title: Catch A11y Regressions with axe-core
format: square
theme: light
accent: "#83af0e"
transition: circle
voice: bm_george
music: none
---

# Catch A11y Regressions with axe-core

@use title

Fail PRs on missing labels, contrast, and broken ARIA

@say Run automated axe checks inside Playwright tests to catch common accessibility issues continuously.

## Practical example

@use code

```ts
const results = await new AxeBuilder({ page }).analyze();
expect(results.violations).toEqual([]);
```

@say Fail PRs on missing labels, contrast, and broken ARIA

## Step by step

@use steps

1. Zero effort guard: Baseline current behavior first.
2. Not complete: Make the smallest safe change.
3. Fast check: Monitor after rollout.

@say Start by checking zero effort guard.
@say Apply not complete carefully.
@say Finish with fast check and watch metrics.

## Remember this

@use cards

- :clock: Zero effort guard: Catches contrast and missing alt
- :refresh-cw: Not complete: Pair with real keyboard Tab testing
- :eye: Fast check: Runs in milliseconds per route

@say Zero effort guard, Catches contrast and missing alt
@say Not complete, Pair with real keyboard Tab testing
@say Fast check, Runs in milliseconds per route
