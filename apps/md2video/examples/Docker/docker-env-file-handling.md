---
app: md2video
version: 1
title: Keep Runtime Secrets Out of Dockerfiles
format: wide
theme: light
accent: "#3228bd"
transition: dip
voice: bm_george
music: none
---

# Keep Runtime Secrets Out of Dockerfiles

@use title

Inject environment config at run time, never build time

@say Use env_file or orchestrator secrets at startup instead of hardcoding values inside Dockerfiles.

## Key points to watch

@use cards

- :eye: One artifact: Promote identical image dev to prod
- :tag: No leakage: Secrets stay out of image registries
- :database: Read-only env: Validate required vars on app boot

@say One artifact, Promote identical image dev to prod
@say No leakage, Secrets stay out of image registries
@say Read-only env, Validate required vars on app boot

## Practical example

@use terminal

```console
$ docker run --env-file .env.local -p 3000:3000 api
```

@say Inject environment config at run time, never build time

## Rollout checklist

@use checklist

- [x] One artifact verified in staging
- [ ] No leakage verified in staging
- [ ] Read-only env verified in staging

@say Confirm one artifact and no leakage before shipping.
