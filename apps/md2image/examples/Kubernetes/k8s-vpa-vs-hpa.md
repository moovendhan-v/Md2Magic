---
app: md2image
version: 1
title: VPA vs HPA: Scale Size vs Count
sizes: carousel, slide
theme: dark
accent: "#dc56c8"
background: glow
font: bold
---

# VPA vs HPA: Scale Size vs **Count**

@use title
@label Kubernetes

Avoid vertical and horizontal autoscalers fighting on CPU

## Copy-paste pattern

@use code
@background plain

```text
HPA: adds/removes pod replicas (horizontal)
VPA: tunes pod CPU/memory size (vertical)
```

## Three things to remember

@use cards

- :check: Never collide: Do not let both chase CPU simultaneously
- :circle-check: Rec mode first: Run VPA in Off mode for sizing data
- :layers: Right-size fast: Cuts overprovisioned cloud node bills

## Before you ship

@use checklist
@background plain

- [x] Never collide checked
- [ ] Rec mode first checked
- [ ] Right-size fast checked

## Save this **Kubernetes** note

@use title
@background field

Avoid vertical and horizontal autoscalers fighting on CPU

@button Bookmark for later

```caption
Use HPA for stateless horizontal replicas and VPA in recommendation mode to right-size requests.

Avoid vertical and horizontal autoscalers fighting on CPU

#vpavshpa #kubernetesautoscaling
```
