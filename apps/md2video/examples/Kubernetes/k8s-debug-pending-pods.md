---
app: md2video
version: 1
title: Fix Pods Stuck in Pending
format: tall
theme: dark
accent: "#dc56d9"
transition: zoom
voice: am_michael
music: none
---

# Fix Pods Stuck in Pending

@use title

Read scheduler events to spot resource or taint blocks

@say Diagnose Pending pods by checking insufficient CPU/memory, unbound PVCs, and node selectors.

## Why it matters

@use cards

- :gauge: Insufficient CPU: Lower request or add node capacity
- :clock: Unbound PVC: Verify StorageClass and volume zone
- :refresh-cw: Taint mismatch: Check node taints and tolerations

@say Insufficient CPU, Lower request or add node capacity
@say Unbound PVC, Verify StorageClass and volume zone
@say Taint mismatch, Check node taints and tolerations

## Quick snippet

@use terminal

```console
$ kubectl describe pod stuck-pod | grep -A8 Events:
```

@say Diagnose Pending pods by checking insufficient CPU/memory, unbound PVCs, and node selectors.

## The takeaway

@use words

Read scheduler events to spot resource or taint blocks

@say Keep fix pods stuck in pending simple, repeatable, and verified in CI.
