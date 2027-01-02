---
app: md2image
version: 1
title: AWS IAM for Pods with IRSA / Pod Identity
sizes: linkedin, x
theme: dark
accent: "#54d5de"
background: glow
font: mono
---

# AWS IAM for Pods with IRSA / Pod **Identity**

@use title
@label Kubernetes

Stop sharing node EC2 instance roles across every pod

## Step by step

@use steps
@background plain

1. No node blast: Compromised app pod lacks node perms
2. Zero static keys: Temporary tokens rotate automatically
3. Least privilege: One role per microservice

## At a glance

@use code

```text
ServiceAccount -> OIDC / Pod Identity -> Scoped IAM Role
```

## Quick check

@use checklist
@background plain

- [x] No node blast checked
- [ ] Zero static keys checked
- [ ] Least privilege checked

## Keep it **simple**

@use punch

```caption
Bind one scoped IAM role strictly to each pod's ServiceAccount using OIDC or EKS Pod Identity.

Stop sharing node EC2 instance roles across every pod

#irsa #ekspodidentity #awskubernetes
```
