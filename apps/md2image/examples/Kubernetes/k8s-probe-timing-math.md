---
app: md2image
version: 1
title: Calculate Safe Kubernetes Probe Budgets
sizes: carousel, blog
theme: light
accent: "#8e1a8b"
background: glow
font: narrow
---

# Calculate Safe Kubernetes Probe **Budgets**

@use title
@label Kubernetes

Avoid killing slow-starting apps with bad failureThreshold math

## Copy-paste pattern

@use code
@background plain

```text
Budget = periodSeconds × failureThreshold
Example: 5s × 30 = 150s max startup window
```

## Three things to remember

@use cards

- :tag: Use startupProbe: Cleaner than giant initialDelaySeconds
- :database: Keep timeout >= 2s: Prevent false flips on brief CPU jitter
- :server: Test cold boot: Measure worst-case startup in staging

## Before you ship

@use checklist
@background plain

- [x] Use startupProbe checked
- [ ] Keep timeout >= 2s checked
- [ ] Test cold boot checked

## Save this **Kubernetes** note

@use title
@background field

Avoid killing slow-starting apps with bad failureThreshold math

@button Bookmark for later

```caption
Compute exact timeout = initialDelay + periodSeconds * failureThreshold before rolling out.

Avoid killing slow-starting apps with bad failureThreshold math

#kubernetesprobemath #failurethreshold #startupprobe
```
