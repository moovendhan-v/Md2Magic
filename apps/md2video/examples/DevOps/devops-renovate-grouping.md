---
app: md2video
version: 1
title: Tame Dependency Noise with Renovate Groups
format: tall
theme: light
accent: "#913621"
transition: zoom
voice: bf_emma
music: none
---

# Tame Dependency Noise with Renovate Groups

@use title

Batch minor patches into one weekly PR instead of twenty

@say Group related npm or Docker patch updates so CI runs once and reviewers stay happy.

## Why it matters

@use cards

- :check: Less fatigue: One review replaces 15 noisy PRs
- :circle-check: Auto-merge minor: Only when CI tests are trustworthy
- :layers: Security fast: Leave critical CVEs ungrouped

@say Less fatigue, One review replaces 15 noisy PRs
@say Auto-merge minor, Only when CI tests are trustworthy
@say Security fast, Leave critical CVEs ungrouped

## Quick snippet

@use code

```json
{
  "packageRules": [{ "matchUpdateTypes": ["patch"], "groupName": "all patch deps" }]
}
```

@say Group related npm or Docker patch updates so CI runs once and reviewers stay happy.

## The takeaway

@use words

Batch minor patches into one weekly PR instead of twenty

@say Keep tame dependency noise with renovate groups simple, repeatable, and verified in CI.
