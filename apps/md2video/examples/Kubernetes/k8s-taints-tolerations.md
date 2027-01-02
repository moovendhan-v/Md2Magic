---
app: md2video
version: 1
title: Taints, Tolerations, and Affinity
format: tall
theme: light
accent: "#322191"
transition: push
voice: bf_emma
music: none
---

# Taints, Tolerations, and Affinity

@use title

Place GPU, batch, and API workloads on the right nodes

@say Combine node taints with pod tolerations and affinity rules to isolate noisy workloads.

## Why it matters

@use cards

- :check: NoSchedule: Blocks pods without matching toleration
- :circle-check: Soft preference: Use preferredDuringScheduling for balance
- :layers: Anti-affinity: Spread replicas across separate zones

@say NoSchedule, Blocks pods without matching toleration
@say Soft preference, Use preferredDuringScheduling for balance
@say Anti-affinity, Spread replicas across separate zones

## Quick snippet

@use terminal

```console
$ kubectl taint nodes node-gpu gpu=true:NoSchedule
```

@say Combine node taints with pod tolerations and affinity rules to isolate noisy workloads.

## The takeaway

@use words

Place GPU, batch, and API workloads on the right nodes

@say Keep taints, tolerations, and affinity simple, repeatable, and verified in CI.
