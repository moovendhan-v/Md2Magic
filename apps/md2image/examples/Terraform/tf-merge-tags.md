---
app: md2image
version: 1
title: Consistent AWS Tagging with default_tags
sizes: linkedin, carousel
theme: light
accent: "#5e11a2"
background: plain
font: narrow
---

# Consistent AWS Tagging with **default_tags**

@use title
@label Terraform

Guarantee every resource gets CostCenter and Env tags

## Copy-paste pattern

@use code
@background dots

```hcl
tags = merge(local.common_tags, { Name = "orders-api" })
```

## Three things to remember

@use cards

- :save: Billing clarity: Track spend by service automatically
- :file-text: Skip dupes: default_tags covers most AWS resources
- :activity: Ignore drift: Watch provider tag update diffs

## Before you ship

@use checklist
@background dots

- [x] Billing clarity checked
- [ ] Skip dupes checked
- [ ] Ignore drift checked

## Save this **Terraform** note

@use title
@background field

Guarantee every resource gets CostCenter and Env tags

@button Bookmark for later

```caption
Combine provider default_tags with per-resource overrides so billing and ownership stay accurate.

Guarantee every resource gets CostCenter and Env tags

#terraformdefaulttags #merge #finops
```
