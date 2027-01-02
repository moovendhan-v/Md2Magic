---
app: md2image
version: 1
title: Clean Up Finished Kubernetes Jobs Automatically
sizes: square, linkedin
theme: dark
accent: "#c133e1"
background: grid
font: bold
---

# Clean Up Finished Kubernetes Jobs **Automatically**

@use title
@label Kubernetes

Stop completed Jobs piling up inside etcd forever

## Step by step

@use steps
@background plain

1. Clean cluster: Auto-deletes finished pods after 1 hour
2. Cap retries: Prevents infinite crash loops on bad input
3. Active deadline: Bound runaway batch job runtime

## At a glance

@use code

```yaml
spec:
  backoffLimit: 3
  ttlSecondsAfterFinished: 3600
```

## Quick check

@use checklist
@background plain

- [x] Clean cluster checked
- [ ] Cap retries checked
- [ ] Active deadline checked

## Keep it **simple**

@use punch

```caption
Set backoffLimit and ttlSecondsAfterFinished on every one-off Kubernetes Job.

Stop completed Jobs piling up inside etcd forever

#kubernetesjob #ttlsecondsafterfinished
```
