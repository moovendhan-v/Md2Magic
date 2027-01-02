---
app: md2video
version: 1
title: Speed Up Builds with Cache Mounts
format: square
theme: dark
accent: "#38dcc5"
transition: cut
voice: am_michael
music: none
---

# Speed Up Builds with Cache Mounts

@use title

Keep npm, pip, and Go caches warm across rebuilds

@say Mount persistent package caches during Docker builds without copying cache bytes into the image.

## Practical example

@use code

```dockerfile
RUN --mount=type=cache,target=/root/.npm \
  npm ci --prefer-offline
```

@say Keep npm, pip, and Go caches warm across rebuilds

## Step by step

@use steps

1. Faster rebuilds: Baseline current behavior first.
2. Clean image: Make the smallest safe change.
3. Works everywhere: Monitor after rollout.

@say Start by checking faster rebuilds.
@say Apply clean image carefully.
@say Finish with works everywhere and watch metrics.

## Remember this

@use cards

- :server: Faster rebuilds: Reuses downloaded tarballs
- :network: Clean image: Cache stays outside final image layers
- :save: Works everywhere: npm, pnpm, pip, apt, and go mod

@say Faster rebuilds, Reuses downloaded tarballs
@say Clean image, Cache stays outside final image layers
@say Works everywhere, npm, pnpm, pip, apt, and go mod
