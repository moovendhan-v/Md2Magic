---
app: md2video
version: 1
title: Pin Base Images by SHA256 Digest
format: wide
theme: light
accent: "#0fa33e"
transition: wipe
voice: bf_emma
music: none
---

# Pin Base Images by SHA256 Digest

@use title

Make container rebuilds reproducible and tamper-evident

@say Lock production base images to exact SHA256 digests instead of mutable tags like node:22.

## Key points to watch

@use cards

- :check: Tag drift: :latest and :22 silently change weekly
- :circle-check: Reproducible builds: Same OS libraries every run
- :layers: Auto-bump: Let Renovate open digest update PRs

@say Tag drift, ,latest and ,22 silently change weekly
@say Reproducible builds, Same OS libraries every run
@say Auto-bump, Let Renovate open digest update PRs

## Practical example

@use code

```dockerfile
FROM node:22-alpine@sha256:0123456789abcdef...
```

@say Make container rebuilds reproducible and tamper-evident

## Rollout checklist

@use checklist

- [x] Tag drift verified in staging
- [ ] Reproducible builds verified in staging
- [ ] Auto-bump verified in staging

@say Confirm tag drift and reproducible builds before shipping.
