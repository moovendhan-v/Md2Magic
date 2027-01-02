---
app: md2image
version: 1
title: Safe Node Maintenance: Cordon vs Drain
sizes: square, linkedin
theme: light
accent: "#1f9336"
background: plain
font: narrow
---

# Safe Node Maintenance: Cordon vs **Drain**

@use title
@label Kubernetes

Evict workloads gracefully before patching Linux kernels

## Step by step

@use steps
@background dots

1. cordon first: Blocks new pods from scheduling
2. drain next: Evicts running pods honoring PDBs
3. uncordon after: Return node back to pool cleanly

## At a glance

@use terminal

```console
$ kubectl cordon node-2
$ kubectl drain node-2 --ignore-daemonsets --delete-emptydir-data
```

## Quick check

@use checklist
@background dots

- [x] cordon first checked
- [ ] drain next checked
- [ ] uncordon after checked

## Keep it **simple**

@use punch

```caption
Understand what cordon stops versus what drain evicts so node upgrades stay zero-downtime.

Evict workloads gracefully before patching Linux kernels

#kubectlcordon #drain #uncordon #kubernetes
```
