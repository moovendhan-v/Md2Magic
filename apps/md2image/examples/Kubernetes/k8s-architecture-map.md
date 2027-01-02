---
app: md2image
version: 1
title: Kubernetes Control Plane vs Worker Nodes
sizes: linkedin, carousel
theme: dark
accent: "#5b45d9"
background: plain
font: bold
---

# Kubernetes Control Plane vs Worker **Nodes**

@use title
@label Kubernetes

Spot which component schedules, stores, and runs pods

## Copy-paste pattern

@use code
@background dots

```text
Control Plane: API Server | etcd | Scheduler | Controllers
Worker Node:   kubelet | kube-proxy | Container Runtime
```

## Three things to remember

@use cards

- :clock: etcd truth: All cluster state lives inside etcd
- :refresh-cw: API gatekeeper: Every kubectl command hits API Server
- :eye: kubelet acts: Reconciles local containers to pod spec

## Before you ship

@use checklist
@background dots

- [x] etcd truth checked
- [ ] API gatekeeper checked
- [ ] kubelet acts checked

## Save this **Kubernetes** note

@use title
@background field

Spot which component schedules, stores, and runs pods

@button Bookmark for later

```caption
One clean mental map of API Server, etcd, Scheduler, Controller Manager, kubelet, and kube-proxy.

Spot which component schedules, stores, and runs pods

#kubernetesarchitecture #controlplane #etcd
```
