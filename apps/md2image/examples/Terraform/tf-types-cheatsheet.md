---
app: md2image
version: 1
title: Terraform Variable Types Quick Guide
sizes: square, linkedin
theme: light
accent: "#b31e26"
background: gradient
font: clean
---

# Terraform Variable Types Quick **Guide**

@use title
@label Terraform

Pick strict object() types over loose any in modules

## Step by step

@use steps
@background plain

1. Auto-defaults: optional() eliminates messy merge hacks
2. Strict contracts: Catches missing keys before plan
3. Self-documenting: Readers see exact module inputs

## At a glance

@use code

```hcl
variable "service" {
  type = object({
    name = string
    port = number
    tls  = optional(bool, true)
  })
}
```

## Quick check

@use checklist
@background plain

- [x] Auto-defaults checked
- [ ] Strict contracts checked
- [ ] Self-documenting checked

## Keep it **simple**

@use punch

```caption
Use typed object, optional(), map, set, and list schemas so bad inputs fail clearly.

Pick strict object() types over loose any in modules

#terraformtypes #optionalobject
```
