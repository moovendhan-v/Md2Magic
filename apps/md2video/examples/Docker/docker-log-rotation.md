---
app: md2video
version: 1
title: Cap Docker Container Log Size
format: square
theme: dark
accent: "#8f1dd7"
transition: circle
voice: af_heart
music: none
---

# Cap Docker Container Log Size

@use title

Stop stdout logs from filling up your server disk

@say Configure json-file max-size and max-file globally so long-running containers never eat 100% disk.

## Practical example

@use code

```json
{
  "log-driver": "json-file",
  "log-opts": { "max-size": "10m", "max-file": "3" }
}
```

@say Stop stdout logs from filling up your server disk

## Step by step

@use steps

1. Silent killer: Baseline current behavior first.
2. Cap globally: Make the smallest safe change.
3. Better in prod: Monitor after rollout.

@say Start by checking silent killer.
@say Apply cap globally carefully.
@say Finish with better in prod and watch metrics.

## Remember this

@use cards

- :circle-check: Silent killer: Default logs grow without bound
- :layers: Cap globally: Put defaults in /etc/docker/daemon.json
- :gauge: Better in prod: Ship logs to Loki or CloudWatch

@say Silent killer, Default logs grow without bound
@say Cap globally, Put defaults in /etc/docker/daemon.json
@say Better in prod, Ship logs to Loki or CloudWatch
