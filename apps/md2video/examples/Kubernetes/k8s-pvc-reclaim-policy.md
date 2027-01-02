---
app: md2video
version: 1
title: PVC Reclaim Policies Explained
format: tall
theme: light
accent: "#c22434"
transition: fade
voice: bm_george
music: none
---

# PVC Reclaim Policies Explained

@use title

Avoid losing database disks when deleting PVCs

@say Use Retain instead of Delete on production StorageClasses so deleted claims keep underlying disks.

## Why it matters

@use cards

- :eye: Retain safety: Disk survives accidental PVC delete
- :tag: WaitForFirstConsumer: Creates volume in pod's exact AZ
- :database: Snapshots: Schedule CSI volume backups daily

@say Retain safety, Disk survives accidental PVC delete
@say WaitForFirstConsumer, Creates volume in pod's exact AZ
@say Snapshots, Schedule CSI volume backups daily

## Quick snippet

@use code

```yaml
kind: StorageClass
reclaimPolicy: Retain
volumeBindingMode: WaitForFirstConsumer
```

@say Use Retain instead of Delete on production StorageClasses so deleted claims keep underlying disks.

## The takeaway

@use words

Avoid losing database disks when deleting PVCs

@say Keep pvc reclaim policies explained simple, repeatable, and verified in CI.
