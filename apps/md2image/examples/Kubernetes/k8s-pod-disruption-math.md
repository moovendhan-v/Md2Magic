---
app: md2image
version: 1
title: Pick minAvailable vs maxUnavailable
sizes: linkedin, carousel
theme: light
accent: "#c22824"
background: corner
font: narrow
---

# Pick minAvailable vs **maxUnavailable**

@use title
@label Kubernetes

Balance safe drains for small and large K8s deployments

## Copy-paste pattern

@use code
@background plain

```text
2 replicas: minAvailable: 1 (1 moves safely)
10 replicas: maxUnavailable: 20% (drains 2 nodes fast)
Never set minAvailable == replicas!
```

## Three things to remember

@use cards

- :gauge: Small trap: 1 replica + minAvailable 1 blocks drains
- :clock: Large fleets: Percent drains speed OS patching
- :refresh-cw: Always test: Dry-run node drain in staging first

## Before you ship

@use checklist
@background plain

- [x] Small trap checked
- [ ] Large fleets checked
- [ ] Always test checked

## Save this **Kubernetes** note

@use title
@background field

Balance safe drains for small and large K8s deployments

@button Bookmark for later

```caption
Use maxUnavailable: 1 for large fleets and careful minAvailable math for two-replica services.

Balance safe drains for small and large K8s deployments

#minavailablevsmaxunavailable #pdb #k8s
```
