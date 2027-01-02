---
app: md2video
version: 1
title: Lift State Only as High as Needed
format: square
theme: dark
accent: "#dac72f"
transition: circle
voice: am_michael
music: none
---

# Lift State Only as High as Needed

@use title

Avoid putting local modal state in your root App component

@say Keep state local first, lift only to the closest shared parent, and co-locate updates.

## Practical example

@use code

```text
Local input -> keep inside component
Shared filter -> lift to closest parent
Server cache -> TanStack Query
```

@say Avoid putting local modal state in your root App component

## Step by step

@use steps

1. Fewer renders: Baseline current behavior first.
2. Simpler props: Make the smallest safe change.
3. Easy delete: Monitor after rollout.

@say Start by checking fewer renders.
@say Apply simpler props carefully.
@say Finish with easy delete and watch metrics.

## Remember this

@use cards

- :save: Fewer renders: Siblings stay untouched on updates
- :file-text: Simpler props: Cuts deep prop-drilling chains
- :activity: Easy delete: Removing a feature removes its state

@say Fewer renders, Siblings stay untouched on updates
@say Simpler props, Cuts deep prop-drilling chains
@say Easy delete, Removing a feature removes its state
