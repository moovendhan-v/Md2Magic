---
app: md2video
version: 1
title: Kubernetes DaemonSet Patterns
format: tall
theme: dark
accent: "#90e740"
transition: push
voice: am_michael
music: none
---

# Kubernetes DaemonSet Patterns

@use title

Run one agent pod reliably on every cluster node

@say Use DaemonSets for log shippers, metric exporters, CNI plugins, and security agents.

## Why it matters

@use cards

- :refresh-cw: One per node: New nodes auto-receive the pod
- :eye: Tolerations: Reach tainted system nodes when needed
- :tag: Resource caps: Keep node agents lightweight

@say One per node, New nodes auto-receive the pod
@say Tolerations, Reach tainted system nodes when needed
@say Resource caps, Keep node agents lightweight

## Quick snippet

@use code

```yaml
kind: DaemonSet
spec:
  selector:
    matchLabels: { app: fluent-bit }
```

@say Use DaemonSets for log shippers, metric exporters, CNI plugins, and security agents.

## The takeaway

@use words

Run one agent pod reliably on every cluster node

@say Keep kubernetes daemonset patterns simple, repeatable, and verified in CI.
