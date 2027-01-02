---
app: md2image
version: 1
title: Kubernetes QoS: Guaranteed vs Burstable
sizes: instagram, linkedin
theme: dark
accent: "#31e3b3"
background: grid
font: mono
---

# Kubernetes QoS: Guaranteed vs **Burstable**

@use title
@label Kubernetes

Predict which pod gets evicted first on memory pressure

## Key takeaways

@use cards
@background plain

- :eye: Protect core: Give DBs and gateways Guaranteed QoS
- :tag: Watch BestEffort: Never ship unconfigured prod pods
- :database: Eviction order: kubelet reclaims lowest priority first

## Quick reference

@use code

```text
BestEffort (evicted 1st): no requests/limits
Burstable  (evicted 2nd): request < limit
Guaranteed (evicted last): request == limit
```

## Action checklist

@use checklist
@background plain

- [x] Protect core checked
- [ ] Watch BestEffort checked
- [ ] Eviction order checked

## Save this **Kubernetes** note

@use title
@background field

Predict which pod gets evicted first on memory pressure

@button Bookmark for later

```caption
Set equal CPU/memory requests and limits for Guaranteed QoS on critical production workloads.

Predict which pod gets evicted first on memory pressure

#kubernetesqos #guaranteedburstablebesteffort
```
