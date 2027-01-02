---
app: md2image
version: 1
title: Keep Replicas Apart with Pod Anti-Affinity
sizes: github, blog
theme: light
accent: "#1657bb"
background: gradient
font: clean
---

# Keep Replicas Apart with Pod **Anti-Affinity**

@use title
@label Kubernetes

Stop all three API pods landing on one single worker node

## Key takeaways

@use cards
@background plain

- :server: Hostname key: Spreads across distinct worker nodes
- :network: Zone key: Survives entire availability zone outage
- :save: Soft vs hard: Hard blocks scheduling if nodes are scarce

## Quick reference

@use code

```yaml
podAntiAffinity:
  preferredDuringSchedulingIgnoredDuringExecution:
    - weight: 100
      podAffinityTerm: { topologyKey: kubernetes.io/hostname }
```

## Action checklist

@use checklist
@background plain

- [x] Hostname key checked
- [ ] Zone key checked
- [ ] Soft vs hard checked

## Save this **Kubernetes** note

@use title
@background field

Stop all three API pods landing on one single worker node

@button Bookmark for later

```caption
Use preferred or required podAntiAffinity keyed on hostname so a node crash never drops 100% traffic.

Stop all three API pods landing on one single worker node

#podantiaffinity #kubernetesha
```
