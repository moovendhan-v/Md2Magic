---
app: md2image
version: 1
title: Segment Prod & Dev on Transit Gateway
sizes: square, linkedin
theme: dark
accent: "#ea3e89"
background: gradient
font: mono
---

# Segment Prod & Dev on Transit **Gateway**

@use title
@label AWS

Isolate VPC environments using separate TGW route tables

## Step by step

@use steps
@background plain

1. Zero lateral leak: Enforced at network backbone
2. Central egress: Optional inspection firewall VPC
3. Document CIDRs: Track IP blocks in one source file

## At a glance

@use code

```text
Dev Route Table  -> Shared Services only
Prod Route Table -> Shared Services only
Prod and Dev cannot route to each other
```

## Quick check

@use checklist
@background plain

- [x] Zero lateral leak checked
- [ ] Central egress checked
- [ ] Document CIDRs checked

## Keep it **simple**

@use punch

```caption
Prevent dev VPCs from ever reaching prod databases by mapping each tier to its own route table.

Isolate VPC environments using separate TGW route tables

#transitgatewayroutetable #awssegmentation
```
