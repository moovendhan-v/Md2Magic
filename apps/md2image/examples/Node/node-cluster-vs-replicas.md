---
app: md2image
version: 1
title: Prefer Container Replicas Over Node Cluster
sizes: square, linkedin
theme: dark
accent: "#cedd4b"
background: gradient
font: mono
---

# Prefer Container Replicas Over Node **Cluster**

@use title
@label Node

Let Kubernetes or ECS supervise workers cleanly

## Step by step

@use steps
@background plain

1. Cleaner metrics: Per-container CPU, RAM, and restarts
2. Zero zombie: Orchestrator restarts crashed pod cleanly
3. Simpler code: Less custom IPC logic to debug

## At a glance

@use code

```text
Old VM era:    Node cluster module inside 1 box
Container era: 1 Node process per container, N replicas
```

## Quick check

@use checklist
@background plain

- [x] Cleaner metrics checked
- [ ] Zero zombie checked
- [ ] Simpler code checked

## Keep it **simple**

@use punch

```caption
Avoid complex in-process cluster code inside containers — run one process per container replica.

Let Kubernetes or ECS supervise workers cleanly

#nodeclustervskubernetesreplicas
```
