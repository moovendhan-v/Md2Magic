---
app: md2video
version: 1
title: Pass Build Secrets Safely in BuildKit
format: wide
theme: light
accent: "#b06e17"
transition: sheet
voice: bm_george
music: none
---

# Pass Build Secrets Safely in BuildKit

@use title

Install private npm packages without baking tokens

@say Use BuildKit --mount=type=secret so registry tokens never persist inside Docker image history.

## Key points to watch

@use cards

- :database: Never use ENV: ENV tokens stay visible in docker history
- :server: Never use ARG: ARG leaks inside layer metadata
- :network: Ephemeral mount: Exists only for that single RUN step

@say Never use ENV, ENV tokens stay visible in docker history
@say Never use ARG, ARG leaks inside layer metadata
@say Ephemeral mount, Exists only for that single RUN step

## Practical example

@use code

```dockerfile
RUN --mount=type=secret,id=npmrc,target=/root/.npmrc \
  npm ci
```

@say Install private npm packages without baking tokens

## Rollout checklist

@use checklist

- [x] Never use ENV verified in staging
- [ ] Never use ARG verified in staging
- [ ] Ephemeral mount verified in staging

@say Confirm never use env and never use arg before shipping.
