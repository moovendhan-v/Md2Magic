---
app: md2image
version: 1
title: Calculate Subnets Cleanly with cidrsubnet()
sizes: carousel, blog
theme: light
accent: "#20b125"
background: gradient
font: narrow
---

# Calculate Subnets Cleanly with **cidrsubnet()**

@use title
@label Terraform

Never compute overlapping VPC IP ranges by hand again

## Copy-paste pattern

@use code
@background plain

```hcl
cidr_block = cidrsubnet("10.0.0.0/16", 8, count.index)
```

## Three things to remember

@use cards

- :server: Zero overlap: Math guarantees disjoint ranges
- :network: Scales AZs: Works cleanly across 2, 3, or 6 zones
- :save: Leave room: Plan future /16 blocks non-overlapping

## Before you ship

@use checklist
@background plain

- [x] Zero overlap checked
- [ ] Scales AZs checked
- [ ] Leave room checked

## Save this **Terraform** note

@use title
@background field

Never compute overlapping VPC IP ranges by hand again

@button Bookmark for later

```caption
Use Terraform cidrsubnet() so public, private, and DB subnets stay deterministic across AZs.

Never compute overlapping VPC IP ranges by hand again

#cidrsubnet #vpccidr #terraform
```
