---
app: md2image
version: 1
title: Use -replace Instead of Deprecated taint
sizes: instagram, linkedin
theme: light
accent: "#24a6b7"
background: grid
font: clean
---

# Use -replace Instead of Deprecated **taint**

@use title
@label Terraform

Force clean recreation of one broken instance safely

## Key takeaways

@use cards
@background plain

- :activity: Plan visible: Safer than mutating state with taint
- :check: Targeted fix: Recreates one broken node cleanly
- :circle-check: Find root cause: Fix config drift so it stays healthy

## Quick reference

@use terminal

```console
$ terraform plan -replace="aws_instance.worker"
```

## Action checklist

@use checklist
@background plain

- [x] Plan visible checked
- [ ] Targeted fix checked
- [ ] Find root cause checked

## Save this **Terraform** note

@use title
@background field

Force clean recreation of one broken instance safely

@button Bookmark for later

```caption
Use terraform apply -replace=... so the recreation shows up clearly inside the reviewed plan.

Force clean recreation of one broken instance safely

#terraformreplace #taintdeprecated
```
