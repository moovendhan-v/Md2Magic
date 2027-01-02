---
app: md2image
version: 1
title: Protect Critical Pods with PriorityClass
sizes: carousel, slide
theme: dark
accent: "#db2436"
background: corner
font: mono
---

# Protect Critical Pods with **PriorityClass**

@use title
@label Kubernetes

Ensure ingress and monitoring beat batch jobs on nodes

## Copy-paste pattern

@use code
@background plain

```yaml
kind: PriorityClass
value: 1000000
preemptionPolicy: PreemptLowerPriority
```

## Three things to remember

@use cards

- :network: Protect core: System add-ons outrank dev workloads
- :save: Avoid abuse: Restrict who can set high priority via RBAC
- :file-text: Preemption safe: Pair low jobs with retry handling

## Before you ship

@use checklist
@background plain

- [x] Protect core checked
- [ ] Avoid abuse checked
- [ ] Preemption safe checked

## Save this **Kubernetes** note

@use title
@background field

Ensure ingress and monitoring beat batch jobs on nodes

@button Bookmark for later

```caption
Assign higher PriorityClass values to core APIs so batch spikes never starve production traffic.

Ensure ingress and monitoring beat batch jobs on nodes

#priorityclass #preemption #kubernetes
```
