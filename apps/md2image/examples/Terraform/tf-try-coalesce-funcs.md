---
app: md2image
version: 1
title: Cleaner HCL with try() and coalesce()
sizes: carousel
theme: dark
accent: "#2ed155"
background: corner
font: mono
---

# Cleaner HCL with try() and **coalesce()**

@use title
@label Terraform

Replace nested ternary chains with built-in functions

## Key takeaways

@use cards
@background plain

- :network: No cryptic errors: Safe fallback on optional attributes
- :save: Avoid deep nesting: Split complex maps into locals
- :file-text: Keep simple: Clear HCL beats clever one-liners

## Quick reference

@use code

```hcl
endpoint = coalesce(var.custom_url, aws_lb.api.dns_name)
```

## Action checklist

@use checklist
@background plain

- [x] No cryptic errors checked
- [ ] Avoid deep nesting checked
- [ ] Keep simple checked

## Save this **Terraform** note

@use title
@background field

Replace nested ternary chains with built-in functions

@button Bookmark for later

```caption
Use try, coalesce, lookup, and one cleanly for readable expressions in Terraform modules.

Replace nested ternary chains with built-in functions

#terraformtrycoalesce #hclfunctions
```
