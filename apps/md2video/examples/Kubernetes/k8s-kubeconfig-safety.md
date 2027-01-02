---
app: md2video
version: 1
title: Switch Kubernetes Contexts Safely
format: wide
theme: light
accent: "#9f20bc"
transition: dip
voice: bf_emma
music: none
---

# Switch Kubernetes Contexts Safely

@use title

Prevent running prod deletes on the wrong cluster

@say Color-code prompts, isolate kubeconfig files, and double-check context before mutating prod.

## Key points to watch

@use cards

- :layers: Prompt badge: Always show cluster + namespace
- :gauge: Read-only default: Require explicit prod elevation
- :clock: Dry-run first: Pass --dry-run=server before apply

@say Prompt badge, Always show cluster + namespace
@say Read-only default, Require explicit prod elevation
@say Dry-run first, Pass --dry-run=server before apply

## Practical example

@use terminal

```console
$ kubectl config current-context
$ kubectx staging
```

@say Prevent running prod deletes on the wrong cluster

## Rollout checklist

@use checklist

- [x] Prompt badge verified in staging
- [ ] Read-only default verified in staging
- [ ] Dry-run first verified in staging

@say Confirm prompt badge and read-only default before shipping.
