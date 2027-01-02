---
app: md2video
version: 1
title: Organize Kubernetes Namespaces
format: wide
theme: dark
accent: "#2933d6"
transition: sheet
voice: af_heart
music: none
---

# Organize Kubernetes Namespaces

@use title

Separate teams, environments, and platform add-ons

@say Structure namespaces cleanly so RBAC, quotas, and network policies align with ownership.

## Key points to watch

@use cards

- :activity: Never use default: Place every app in its own namespace
- :check: System isolated: Keep monitoring and ingress separate
- :circle-check: Consistent labels: Tag team, env, and cost center

@say Never use default, Place every app in its own namespace
@say System isolated, Keep monitoring and ingress separate
@say Consistent labels, Tag team, env, and cost center

## Practical example

@use terminal

```console
$ kubectl get ns --show-labels
```

@say Separate teams, environments, and platform add-ons

## Rollout checklist

@use checklist

- [x] Never use default verified in staging
- [ ] System isolated verified in staging
- [ ] Consistent labels verified in staging

@say Confirm never use default and system isolated before shipping.
