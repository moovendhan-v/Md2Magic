---
app: md2video
version: 1
title: Docker Compose Healthchecks
format: square
theme: dark
accent: "#ccda58"
transition: slide
voice: af_heart
music: none
---

# Docker Compose Healthchecks

@use title

Wait until Postgres is truly ready before booting apps

@say Replace naive depends_on with service_healthy conditions so containers stop crashing on boot.

## Practical example

@use code

```yaml
depends_on:
  db:
    condition: service_healthy
```

@say Wait until Postgres is truly ready before booting apps

## Step by step

@use steps

1. Port open != ready: Baseline current behavior first.
2. Fast local dev: Make the smallest safe change.
3. Consistent check: Monitor after rollout.

@say Start by checking port open != ready.
@say Apply fast local dev carefully.
@say Finish with consistent check and watch metrics.

## Remember this

@use cards

- :gauge: Port open != ready: Use pg_isready instead of sleep
- :clock: Fast local dev: Eliminates restart spam on compose up
- :refresh-cw: Consistent check: Mirror prod readiness probe logic

@say Port open != ready, Use pg_isready instead of sleep
@say Fast local dev, Eliminates restart spam on compose up
@say Consistent check, Mirror prod readiness probe logic
