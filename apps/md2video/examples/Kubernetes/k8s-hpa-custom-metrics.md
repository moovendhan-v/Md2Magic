---
app: md2video
version: 1
title: HPA Autoscaling on Requests
format: square
theme: dark
accent: "#d75647"
transition: circle
voice: af_heart
music: none
---

# HPA Autoscaling on Requests

@use title

Scale pods on queue depth or RPS instead of CPU

@say Configure HorizontalPodAutoscaler with target utilization and stabilization windows.

## Practical example

@use code

```yaml
behavior:
  scaleDown:
    stabilizationWindowSeconds: 300
```

@say Scale pods on queue depth or RPS instead of CPU

## Step by step

@use steps

1. CPU lags: Baseline current behavior first.
2. Stabilize down: Make the smallest safe change.
3. Min replicas: Monitor after rollout.

@say Start by checking cpu lags.
@say Apply stabilize down carefully.
@say Finish with min replicas and watch metrics.

## Remember this

@use cards

- :tag: CPU lags: Memory or queue depth fits I/O apps better
- :database: Stabilize down: Avoid flapping during short dips
- :server: Min replicas: Keep at least two for HA

@say CPU lags, Memory or queue depth fits I/O apps better
@say Stabilize down, Avoid flapping during short dips
@say Min replicas, Keep at least two for HA
