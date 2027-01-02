---
app: md2video
version: 1
title: Read-Only Container Filesystems
format: square
theme: dark
accent: "#e920a1"
transition: circle
voice: am_michael
music: none
---

# Read-Only Container Filesystems

@use title

Block runtime tampering inside compromised pods

@say Mount the container root filesystem read-only and grant emptyDir only for /tmp scratch space.

## Practical example

@use code

```yaml
securityContext:
  readOnlyRootFilesystem: true
volumeMounts:
  - { name: tmp, mountPath: /tmp }
```

@say Block runtime tampering inside compromised pods

## Step by step

@use steps

1. Immutable runtime: Baseline current behavior first.
2. Write only /tmp: Make the smallest safe change.
3. Verify early: Monitor after rollout.

@say Start by checking immutable runtime.
@say Apply write only /tmp carefully.
@say Finish with verify early and watch metrics.

## Remember this

@use cards

- :save: Immutable runtime: Attackers cannot drop binaries
- :file-text: Write only /tmp: Mount size-limited emptyDir
- :activity: Verify early: Test cache and upload paths in staging

@say Immutable runtime, Attackers cannot drop binaries
@say Write only /tmp, Mount size-limited emptyDir
@say Verify early, Test cache and upload paths in staging
