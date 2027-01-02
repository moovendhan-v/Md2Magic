---
app: md2image
version: 1
title: How GitOps Continuous Reconciliation Works
sizes: instagram, linkedin
theme: dark
accent: "#29d926"
background: corner
font: bold
---

# How GitOps Continuous Reconciliation **Works**

@use title
@label Kubernetes

Let ArgoCD or Flux pull desired state straight from Git

## Key takeaways

@use cards
@background plain

- :network: Single truth: Every prod change goes through PR review
- :save: Zero laptop creds: Cluster pulls, CI never holds cluster-admin
- :file-text: Instant audit: Git log equals cluster change history

## Quick reference

@use code

```text
Git commit -> Controller detects diff -> Syncs cluster
Manual edit in cluster -> Flagged OutOfSync -> Reverted
```

## Action checklist

@use checklist
@background plain

- [x] Single truth checked
- [ ] Zero laptop creds checked
- [ ] Instant audit checked

## Save this **Kubernetes** note

@use title
@background field

Let ArgoCD or Flux pull desired state straight from Git

@button Bookmark for later

```caption
Stop running manual kubectl apply from laptops — let an in-cluster controller reconcile drift.

Let ArgoCD or Flux pull desired state straight from Git

#gitops #argocd #flux #kubernetes
```
