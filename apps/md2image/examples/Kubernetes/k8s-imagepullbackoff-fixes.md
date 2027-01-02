---
app: md2image
version: 1
title: Fix ImagePullBackOff in 60 Seconds
sizes: github, blog
theme: light
accent: "#1ebea7"
background: grid
font: narrow
---

# Fix ImagePullBackOff in 60 **Seconds**

@use title
@label Kubernetes

Check the four causes behind failed container image pulls

## Key takeaways

@use cards
@background plain

- :activity: Read event msg: kubectl describe pod shows exact reason
- :check: Pin digests: Avoid disappearing mutable tags
- :circle-check: Mirror public: Cache Docker Hub to dodge rate limits

## Quick reference

@use code

```text
1. Wrong tag or typoed image name
2. Missing imagePullSecrets / expired auth
3. Private repo IAM pull role missing
4. arm64 vs amd64 manifest mismatch
```

## Action checklist

@use checklist
@background plain

- [x] Read event msg checked
- [ ] Pin digests checked
- [ ] Mirror public checked

## Save this **Kubernetes** note

@use title
@background field

Check the four causes behind failed container image pulls

@button Bookmark for later

```caption
Verify tag spelling, registry secret, node IAM role, and CPU architecture mismatch.

Check the four causes behind failed container image pulls

#imagepullbackoff #dockerhubratelimit #k8s
```
