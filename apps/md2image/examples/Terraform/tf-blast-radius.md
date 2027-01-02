---
app: md2image
version: 1
title: Minimize Terraform Blast Radius
sizes: story, instagram
theme: dark
accent: "#d93ace"
background: grid
font: mono
---

# Minimize Terraform Blast **Radius**

@use title
@label Terraform

Split stacks by change frequency, team, and risk level

## Step by step

@use steps
@background plain

1. Faster plans: Smaller state files refresh in seconds
2. Clear owners: Security owns Tier 1, apps own Tier 3
3. Safer upgrades: Upgrade provider one stack at a time

## At a glance

@use code

```text
Tier 1 (rare):   org, IAM SSO, audit logs
Tier 2 (medium): VPC, DNS, databases
Tier 3 (daily):  ECS services, Lambdas, queues
```

## Quick check

@use checklist
@background plain

- [x] Faster plans checked
- [ ] Clear owners checked
- [ ] Safer upgrades checked

## Keep it **simple**

@use punch

```caption
Separate rare foundational infra from daily app services so mistakes stay small and recoverable.

Split stacks by change frequency, team, and risk level

#terraformblastradius #statelayers
```
