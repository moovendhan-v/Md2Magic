---
app: md2image
version: 1
title: Design Multi-Account AWS with Terraform
sizes: linkedin, x
theme: dark
accent: "#dd564b"
background: gradient
font: mono
---

# Design Multi-Account AWS with **Terraform**

@use title
@label Terraform

Isolate Security, Network, Staging, and Prod accounts

## Step by step

@use steps
@background plain

1. Strongest wall: Account boundary beats VPC boundary
2. Clean bills: Exact cost breakdown per env automatically
3. Central logs: Ship CloudTrail to locked Security account

## At a glance

@use code

```text
Org Root
  ├── Security (Audit, Logs)
  ├── Shared (DNS, ECR, CI)
  ├── Workloads / Staging
  └── Workloads / Prod
```

## Quick check

@use checklist
@background plain

- [x] Strongest wall checked
- [ ] Clean bills checked
- [ ] Central logs checked

## Keep it **simple**

@use punch

```caption
Use AWS Organizations plus separate accounts for strongest security and billing isolation.

Isolate Security, Network, Staging, and Prod accounts

#awsmultiaccount #organizations #terraform
```
