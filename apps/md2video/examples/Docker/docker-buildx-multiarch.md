---
app: md2video
version: 1
title: Build Multi-Arch Images with Buildx
format: square
theme: light
accent: "#28c026"
transition: circle
voice: bf_emma
music: none
---

# Build Multi-Arch Images with Buildx

@use title

Support Apple Silicon devs and AWS Graviton servers

@say Publish one manifest supporting both linux/amd64 and linux/arm64 using Docker Buildx.

## Practical example

@use terminal

```console
$ docker buildx build --platform linux/amd64,linux/arm64 \
  -t ghcr.io/org/api:1.2 --push .
```

@say Support Apple Silicon devs and AWS Graviton servers

## Step by step

@use steps

1. Same tag: Baseline current behavior first.
2. Cheaper cloud: Make the smallest safe change.
3. Fast CI: Monitor after rollout.

@say Start by checking same tag.
@say Apply cheaper cloud carefully.
@say Finish with fast ci and watch metrics.

## Remember this

@use cards

- :eye: Same tag: Docker pulls matching CPU arch automatically
- :tag: Cheaper cloud: Run native arm64 on Graviton/M-series
- :database: Fast CI: Pair with native arm64 runners when available

@say Same tag, Docker pulls matching CPU arch automatically
@say Cheaper cloud, Run native arm64 on Graviton/M-series
@say Fast CI, Pair with native arm64 runners when available
