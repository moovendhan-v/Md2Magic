---
app: md2video
version: 1
title: Inspect Bloated Layers with History
format: square
theme: light
accent: "#7a9c0d"
transition: circle
voice: bm_george
music: none
---

# Inspect Bloated Layers with History

@use title

Find exactly which instruction added 400 MB

@say Use docker history to pinpoint oversized layers before guessing how to slim an image.

## Practical example

@use terminal

```console
$ docker history --human --no-trunc api:slim
```

@say Find exactly which instruction added 400 MB

## Step by step

@use steps

1. Sort eyes fast: Baseline current behavior first.
2. Compare versions: Make the smallest safe change.
3. Automate budget: Monitor after rollout.

@say Start by checking sort eyes fast.
@say Apply compare versions carefully.
@say Finish with automate budget and watch metrics.

## Remember this

@use cards

- :network: Sort eyes fast: Spot unexpected COPY or cache layers
- :save: Compare versions: Measure before and after edits
- :file-text: Automate budget: Fail CI if image size jumps

@say Sort eyes fast, Spot unexpected COPY or cache layers
@say Compare versions, Measure before and after edits
@say Automate budget, Fail CI if image size jumps
