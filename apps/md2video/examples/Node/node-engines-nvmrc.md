---
app: md2video
version: 1
title: Pin Node Versions Across Team and CI
format: wide
theme: light
accent: "#154c9e"
transition: sheet
voice: bm_george
music: none
---

# Pin Node Versions Across Team and CI

@use title

Stop works-on-my-machine syntax and ABI errors

@say Commit .nvmrc and package.json engines fields so laptops, Docker, and CI run identical Node majors.

## Key points to watch

@use cards

- :check: Match Dockerfile: Keep FROM node:22 aligned with CI
- :circle-check: Fail fast: Set engine-strict if team drifts often
- :layers: LTS track: Upgrade majors intentionally once per year

@say Match Dockerfile, Keep FROM node,22 aligned with CI
@say Fail fast, Set engine-strict if team drifts often
@say LTS track, Upgrade majors intentionally once per year

## Practical example

@use code

```json
{
  "engines": { "node": ">=22.18" }
}
```

@say Stop works-on-my-machine syntax and ABI errors

## Rollout checklist

@use checklist

- [x] Match Dockerfile verified in staging
- [ ] Fail fast verified in staging
- [ ] LTS track verified in staging

@say Confirm match dockerfile and fail fast before shipping.
