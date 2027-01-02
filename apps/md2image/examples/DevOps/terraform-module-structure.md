---
app: md2image
version: 1
title: Clean Terraform module structure
sizes: carousel
theme: dark
accent: "#5b21b6"
background: grid
font: mono
---

# Clean **Terraform**<br>module structure

@use title
@label Terraform

Stop dumping 1,500 lines into one giant main.tf file

## Predictable module layout

@use code

```text module-layout.txt
modules/vpc/
  versions.tf     # Required Terraform & providers
  variables.tf    # Typed inputs with descriptions
  main.tf         # Core resources only
  outputs.tf      # IDs & ARNs for callers
  README.md       # Usage example
```

## Separate environments cleanly

@use versus
@background plain

### Fragile single root

- One huge state file
- Risky blast radius
- Hard to test staging first

### Layered env roots

- Isolated state per env
- Shared versioned modules
- Promote module tags safely

## Module quality habits

@use cards

- :tag: Pin module tags: Reference ?ref=v1.2.0, never main
- :check: Validate inputs: Add validation blocks for env and CIDR
- :save: Minimal outputs: Export only values callers actually need

## Review checklist

@use checklist
@background plain

- [x] Run terraform fmt and terraform validate in CI
- [x] Separate stateful DBs from stateless apps

## Small modules, **small blast radius**

@use title
@background field

Clear files and pinned versions make infrastructure safe for the whole team to edit.

@button Bookmark for your IaC repo

```caption
Consistent file names make every Terraform module instantly readable. Keep modules focused on one concern, isolate state per environment, and pin versions so upgrades stay deliberate.

#terraform #iac #devops #aws
```
