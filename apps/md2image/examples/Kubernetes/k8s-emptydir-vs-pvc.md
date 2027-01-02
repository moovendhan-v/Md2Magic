---
app: md2image
version: 1
title: emptyDir vs PersistentVolumeClaim
sizes: carousel, slide
theme: light
accent: "#13b468"
background: dots
font: narrow
---

# emptyDir vs **PersistentVolumeClaim**

@use title
@label Kubernetes

Pick scratch storage vs durable state in Kubernetes

## Copy-paste pattern

@use code
@background plain

```text
emptyDir: dies with pod, fast local scratch /tmp
PVC:      survives restarts & reschedules, durable data
```

## Three things to remember

@use cards

- :refresh-cw: Set sizeLimit: Prevent runaway /tmp filling worker disk
- :eye: Memory backed: medium: Memory creates tmpfs RAM disk
- :tag: Match AZ: Pair PVCs with WaitForFirstConsumer

## Before you ship

@use checklist
@background plain

- [x] Set sizeLimit checked
- [ ] Memory backed checked
- [ ] Match AZ checked

## Save this **Kubernetes** note

@use title
@background field

Pick scratch storage vs durable state in Kubernetes

@button Bookmark for later

```caption
Use emptyDir for cache/tmp scratch space and PVCs when files must survive pod restarts.

Pick scratch storage vs durable state in Kubernetes

#emptydirvspvc #kubernetesvolumes
```
