---
app: md2image
version: 1
title: Cleanly Map Environment Config Values
sizes: square, linkedin
theme: light
accent: "#b52698"
background: grid
font: narrow
---

# Cleanly Map Environment Config **Values**

@use title
@label Terraform

Keep dev, staging, and prod sizing explicit and readable

## Step by step

@use steps
@background plain

1. Clear diffs: Compare dev.tfvars vs prod.tfvars side by side
2. Skip clever logic: Avoid ternary soup for 5 envs
3. Validate early: Catch missing keys at plan start

## At a glance

@use code

```hcl
# prod.tfvars
instance_type = "t3.medium"
min_tasks     = 3
```

## Quick check

@use checklist
@background plain

- [x] Clear diffs checked
- [ ] Skip clever logic checked
- [ ] Validate early checked

## Keep it **simple**

@use punch

```caption
Store small environment configs in typed map variables or separate tfvars files.

Keep dev, staging, and prod sizing explicit and readable

#tfvars #terraformenvironments
```
