---
app: md2video
version: 1
title: Prefer COPY Over ADD in Dockerfiles
format: square
theme: dark
accent: "#eb7533"
transition: slide
voice: am_michael
music: none
---

# Prefer COPY Over ADD in Dockerfiles

@use title

Keep Dockerfile file copying explicit and predictable

@say Use COPY for local files and reserve ADD only when you explicitly need tar extraction.

## Practical example

@use code

```dockerfile
COPY package.json package-lock.json ./
```

@say Keep Dockerfile file copying explicit and predictable

## Step by step

@use steps

1. Explicit wins: Baseline current behavior first.
2. No mystery URLs: Make the smallest safe change.
3. Clearer reviews: Monitor after rollout.

@say Start by checking explicit wins.
@say Apply no mystery urls carefully.
@say Finish with clearer reviews and watch metrics.

## Remember this

@use cards

- :tag: Explicit wins: COPY never unpacks archives silently
- :database: No mystery URLs: Fetch remote files with verified curl
- :server: Clearer reviews: Readers see exact intent

@say Explicit wins, COPY never unpacks archives silently
@say No mystery URLs, Fetch remote files with verified curl
@say Clearer reviews, Readers see exact intent
