---
app: md2image
version: 1
title: Disable Default ServiceAccount Token Mounts
sizes: instagram, linkedin
theme: light
accent: "#af0e75"
background: paper
font: narrow
---

# Disable Default ServiceAccount Token **Mounts**

@use title
@label Kubernetes

Cut unused API server credentials inside regular app pods

## Key takeaways

@use cards
@background plain

- :circle-check: Zero downside: Most web APIs never call kube-apiserver
- :layers: Smaller blast: Compromised pod lacks bearer token
- :gauge: Per-pod opt-in: Enable only for controllers and operators

## Quick reference

@use code

```yaml
spec:
  automountServiceAccountToken: false
```

## Action checklist

@use checklist
@background plain

- [x] Zero downside checked
- [ ] Smaller blast checked
- [ ] Per-pod opt-in checked

## Save this **Kubernetes** note

@use title
@background field

Cut unused API server credentials inside regular app pods

@button Bookmark for later

```caption
Set automountServiceAccountToken: false when a pod never calls the Kubernetes API.

Cut unused API server credentials inside regular app pods

#automountserviceaccounttoken #k8ssecurity
```
