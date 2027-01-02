---
app: md2video
version: 1
title: StatefulSet vs Deployment
format: square
theme: light
accent: "#af0e8a"
transition: slide
voice: bm_george
music: none
---

# StatefulSet vs Deployment

@use title

Pick the right workload controller for databases

@say Use Deployments for stateless APIs and StatefulSets when pods need stable names and volumes.

## Practical example

@use terminal

```console
$ kubectl get pods -l app=postgres
postgres-0   1/1   Running
postgres-1   1/1   Running
```

@say Pick the right workload controller for databases

## Step by step

@use steps

1. Stable DNS: Baseline current behavior first.
2. Sticky PVC: Make the smallest safe change.
3. Ordered rollout: Monitor after rollout.

@say Start by checking stable dns.
@say Apply sticky pvc carefully.
@say Finish with ordered rollout and watch metrics.

## Remember this

@use cards

- :clock: Stable DNS: postgres-0 keeps its network identity
- :refresh-cw: Sticky PVC: Each replica gets its own disk
- :eye: Ordered rollout: Scales and updates predictably

@say Stable DNS, postgres-0 keeps its network identity
@say Sticky PVC, Each replica gets its own disk
@say Ordered rollout, Scales and updates predictably
