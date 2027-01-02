---
app: md2video
version: 1
title: Debug CrashLoopBackOff Fast
format: square
theme: light
accent: "#1ebe93"
transition: circle
voice: bm_george
music: none
---

# Debug CrashLoopBackOff Fast

@use title

Find the exact exit reason in three kubectl commands

@say Inspect previous container logs, describe events, and exit codes to diagnose CrashLoopBackOff.

## Practical example

@use terminal

```console
$ kubectl logs pod-name --previous
$ kubectl describe pod pod-name | tail -n 25
```

@say Find the exact exit reason in three kubectl commands

## Step by step

@use steps

1. Exit 137: Baseline current behavior first.
2. Exit 1: Make the smallest safe change.
3. ImagePullBackOff: Monitor after rollout.

@say Start by checking exit 137.
@say Apply exit 1 carefully.
@say Finish with imagepullbackoff and watch metrics.

## Remember this

@use cards

- :layers: Exit 137: OOMKilled — raise memory limit
- :gauge: Exit 1: App crash or missing env variable
- :clock: ImagePullBackOff: Check registry auth and tag

@say Exit 137, OOMKilled — raise memory limit
@say Exit 1, App crash or missing env variable
@say ImagePullBackOff, Check registry auth and tag
