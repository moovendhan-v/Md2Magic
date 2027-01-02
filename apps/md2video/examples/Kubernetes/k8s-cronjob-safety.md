---
app: md2video
version: 1
title: Safe Kubernetes CronJobs
format: wide
theme: light
accent: "#2140c4"
transition: wipe
voice: bf_emma
music: none
---

# Safe Kubernetes CronJobs

@use title

Prevent overlapping scheduled jobs and stale runs

@say Configure concurrencyPolicy and history limits on CronJobs so slow runs never pile up.

## Key points to watch

@use cards

- :eye: Forbid overlap: Skip if prior run is still active
- :tag: Deadline: Set startingDeadlineSeconds for outages
- :database: Idempotent task: Always tolerate occasional retries

@say Forbid overlap, Skip if prior run is still active
@say Deadline, Set startingDeadlineSeconds for outages
@say Idempotent task, Always tolerate occasional retries

## Practical example

@use code

```yaml
spec:
  schedule: "*/15 * * * *"
  concurrencyPolicy: Forbid
  successfulJobsHistoryLimit: 3
  failedJobsHistoryLimit: 3
```

@say Prevent overlapping scheduled jobs and stale runs

## Rollout checklist

@use checklist

- [x] Forbid overlap verified in staging
- [ ] Deadline verified in staging
- [ ] Idempotent task verified in staging

@say Confirm forbid overlap and deadline before shipping.
