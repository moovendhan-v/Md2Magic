---
app: md2image
version: 1
title: Sync Vaults with External Secrets Operator
sizes: linkedin, carousel
theme: light
accent: "#c09b1b"
background: grid
font: clean
---

# Sync Vaults with External Secrets **Operator**

@use title
@label Kubernetes

Keep secrets out of Git while deploying via GitOps

## Copy-paste pattern

@use code
@background plain

```text
AWS Secrets Manager -> ExternalSecret CR -> K8s Secret -> Pod
```

## Three things to remember

@use cards

- :activity: GitOps safe: Commit only key reference, never value
- :check: Auto refresh: Syncs rotated credentials on schedule
- :circle-check: IAM IRSA: Authenticate with scoped ServiceAccount role

## Before you ship

@use checklist
@background plain

- [x] GitOps safe checked
- [ ] Auto refresh checked
- [ ] IAM IRSA checked

## Save this **Kubernetes** note

@use title
@background field

Keep secrets out of Git while deploying via GitOps

@button Bookmark for later

```caption
Let External Secrets Operator pull AWS Secrets Manager values natively into Kubernetes Secrets.

Keep secrets out of Git while deploying via GitOps

#externalsecretsoperator #eso #gitops
```
