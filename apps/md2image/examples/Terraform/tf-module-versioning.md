---
app: md2image
version: 1
title: Version Shared Terraform Modules with SemVer
sizes: carousel
theme: dark
accent: "#9aed45"
background: glow
font: bold
---

# Version Shared Terraform Modules with **SemVer**

@use title
@label Terraform

Never break five product teams with a silent module edit

## Key takeaways

@use cards
@background plain

- :check: Stable callers: Teams upgrade on their own schedule
- :circle-check: Changelog clear: Flag renamed inputs or moved blocks
- :layers: Auto PRs: Let Renovate bump module tags cleanly

## Quick reference

@use code

```hcl
module "vpc" {
  source = "git::https://github.com/org/tf-vpc.git?ref=v2.1.0"
}
```

## Action checklist

@use checklist
@background plain

- [x] Stable callers checked
- [ ] Changelog clear checked
- [ ] Auto PRs checked

## Save this **Terraform** note

@use title
@background field

Never break five product teams with a silent module edit

@button Bookmark for later

```caption
Tag module repos with Git SemVer releases and document breaking variable changes clearly.

Never break five product teams with a silent module edit

#terraformmodulesemver #reftag
```
