---
app: md2video
version: 1
title: Stop Leaking .env with .dockerignore
format: tall
theme: dark
accent: "#6431ed"
transition: zoom
voice: af_heart
music: none
---

# Stop Leaking .env with .dockerignore

@use title

Keep secrets and gigabyte caches out of build context

@say Create a strict .dockerignore file before building so local keys never bake into image layers.

## Why it matters

@use cards

- :tag: Build speed: Stops uploading node_modules to daemon
- :database: Secret safety: Prevents .env leaking inside layers
- :server: Smaller context: CI builds start noticeably faster

@say Build speed, Stops uploading node_modules to daemon
@say Secret safety, Prevents .env leaking inside layers
@say Smaller context, CI builds start noticeably faster

## Quick snippet

@use code

```text
.git
node_modules
.env*
dist
*.log
```

@say Create a strict .dockerignore file before building so local keys never bake into image layers.

## The takeaway

@use words

Keep secrets and gigabyte caches out of build context

@say Keep stop leaking .env with .dockerignore simple, repeatable, and verified in CI.
