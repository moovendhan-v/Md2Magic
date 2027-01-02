---
app: md2image
version: 1
title: Swap Certificates & Launch Templates Safely
sizes: linkedin, x
theme: dark
accent: "#d5b520"
background: dots
font: bold
---

# Swap Certificates & Launch Templates **Safely**

@use title
@label Terraform

Keep zero downtime when replacing immutable AWS resources

## Step by step

@use steps
@background plain

1. Name prefix: Pair with name_prefix to avoid clashes
2. Required for LT: Launch templates need it on edits
3. Propagates up: Resources referencing it follow cleanly

## At a glance

@use code

```hcl
lifecycle {
  create_before_destroy = true
}
```

## Quick check

@use checklist
@background plain

- [x] Name prefix checked
- [ ] Required for LT checked
- [ ] Propagates up checked

## Keep it **simple**

@use punch

```caption
Add create_before_destroy so Terraform builds the replacement before removing the live resource.

Keep zero downtime when replacing immutable AWS resources

#createbeforedestroy #nameprefix #terraform
```
