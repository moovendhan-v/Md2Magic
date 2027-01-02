---
app: md2video
version: 1
title: Fast Rollbacks with kubectl rollout
format: square
theme: light
accent: "#a5310d"
transition: cut
voice: bm_george
music: none
---

# Fast Rollbacks with kubectl rollout

@use title

Undo a broken Kubernetes deployment in one command

@say Inspect rollout history and revert immediately to the last healthy ReplicaSet revision.

## Practical example

@use terminal

```console
$ kubectl rollout history deploy/api
$ kubectl rollout undo deploy/api
```

@say Undo a broken Kubernetes deployment in one command

## Step by step

@use steps

1. History limit: Baseline current behavior first.
2. Pause rollout: Make the smallest safe change.
3. GitOps note: Monitor after rollout.

@say Start by checking history limit.
@say Apply pause rollout carefully.
@say Finish with gitops note and watch metrics.

## Remember this

@use cards

- :check: History limit: Keep revisionHistoryLimit at 5-10
- :circle-check: Pause rollout: Freeze a bad canary mid-flight
- :layers: GitOps note: Revert Git commit too so drift never resets

@say History limit, Keep revisionHistoryLimit at 5-10
@say Pause rollout, Freeze a bad canary mid-flight
@say GitOps note, Revert Git commit too so drift never resets
