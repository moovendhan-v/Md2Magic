---
app: md2image
version: 1
title: Keep Helm Overrides Clean Across Envs
sizes: carousel, blog
theme: light
accent: "#402191"
background: plain
font: clean
---

# Keep Helm Overrides Clean Across **Envs**

@use title
@label Kubernetes

Layer shared values.yaml with tiny env-specific overrides

## Copy-paste pattern

@use terminal
@background dots

```console
$ helm upgrade --install api ./chart -f values.yaml -f values-prod.yaml
```

## Three things to remember

@use cards

- :save: Tiny diffs: Easy to compare staging vs prod settings
- :file-text: Pin chart ver: Always pass --version explicitly
- :activity: Template check: Run helm template in CI before merge

## Before you ship

@use checklist
@background dots

- [x] Tiny diffs checked
- [ ] Pin chart ver checked
- [ ] Template check checked

## Save this **Kubernetes** note

@use title
@background field

Layer shared values.yaml with tiny env-specific overrides

@button Bookmark for later

```caption
Put safe defaults in values.yaml and override only replica counts, hosts, and resources per environment.

Layer shared values.yaml with tiny env-specific overrides

#helmvalues #valuesprod #kubernetes
```
