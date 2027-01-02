---
app: md2video
version: 1
title: Native Kubernetes Sidecar Containers
format: square
theme: dark
accent: "#40d926"
transition: slide
voice: am_michael
music: none
---

# Native Kubernetes Sidecar Containers

@use title

Keep logging and proxy sidecars alive cleanly

@say Use restartable init containers so sidecars start before the app and stop after Jobs finish.

## Practical example

@use code

```yaml
initContainers:
  - name: proxy
    restartPolicy: Always
```

@say Keep logging and proxy sidecars alive cleanly

## Step by step

@use steps

1. Start first: Baseline current behavior first.
2. Job friendly: Make the smallest safe change.
3. Ordered stop: Monitor after rollout.

@say Start by checking start first.
@say Apply job friendly carefully.
@say Finish with ordered stop and watch metrics.

## Remember this

@use cards

- :activity: Start first: Ready before main container boots
- :check: Job friendly: Exits cleanly once main container finishes
- :circle-check: Ordered stop: Main drains before proxy shuts down

@say Start first, Ready before main container boots
@say Job friendly, Exits cleanly once main container finishes
@say Ordered stop, Main drains before proxy shuts down
