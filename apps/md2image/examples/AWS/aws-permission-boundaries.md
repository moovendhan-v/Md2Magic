---
app: md2image
version: 1
title: Delegate IAM Safely with Boundaries
sizes: linkedin, x
theme: dark
accent: "#962ce8"
background: grid
font: mono
---

# Delegate IAM Safely with **Boundaries**

@use title
@label AWS

Let developers create roles without escalating to admin

## Step by step

@use steps
@background plain

1. Stops escalation: Dev cannot mint an Admin role
2. CI friendly: Great for Terraform deploy roles
3. Clear errors: AccessDenied shows missing intersection

## At a glance

@use code

```json
Effect: Allow -> Identity Policy ∩ Boundary = Effective
```

## Quick check

@use checklist
@background plain

- [x] Stops escalation checked
- [ ] CI friendly checked
- [ ] Clear errors checked

## Keep it **simple**

@use punch

```caption
Attach a permission boundary capping the maximum actions any developer-created role can hold.

Let developers create roles without escalating to admin

#iampermissionboundary #delegation #aws
```
