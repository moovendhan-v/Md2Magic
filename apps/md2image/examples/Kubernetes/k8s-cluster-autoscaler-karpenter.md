---
app: md2image
version: 1
title: Scale Nodes Fast with Karpenter
sizes: square, linkedin
theme: light
accent: "#67ad10"
background: paper
font: clean
---

# Scale Nodes Fast with **Karpenter**

@use title
@label Kubernetes

Provision right-sized nodes in seconds when pods go Pending

## Step by step

@use steps
@background plain

1. Faster scale-out: Matches exact CPU/RAM/GPU request
2. Lower bill: Bin-packs heterogeneous spot + on-demand
3. Protect PDBs: Consolidation honors disruption budgets

## At a glance

@use code

```text
Pending pods -> Karpenter picks exact instance family & AZ
Consolidates underutilized nodes automatically
```

## Quick check

@use checklist
@background plain

- [x] Faster scale-out checked
- [ ] Lower bill checked
- [ ] Protect PDBs checked

## Keep it **simple**

@use punch

```caption
Compare traditional ASG Cluster Autoscaler node groups with dynamic Karpenter bin-packing.

Provision right-sized nodes in seconds when pods go Pending

#karpenter #clusterautoscaler #eks
```
