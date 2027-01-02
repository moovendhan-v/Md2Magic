---
app: md2image
version: 1
title: Safe Terraform State Commands Reference
sizes: instagram, linkedin
theme: dark
accent: "#eb8d33"
background: plain
font: bold
---

# Safe Terraform State Commands **Reference**

@use title
@label Terraform

Know list, show, mv, rm, and import without guessing

## Key takeaways

@use cards
@background dots

- :clock: Prefer blocks: Use moved/import/removed in code
- :refresh-cw: Read-only safe: list and show never change infra
- :eye: Backup first: Enable S3 versioning before edits

## Quick reference

@use terminal

```console
$ terraform state list
$ terraform state show aws_s3_bucket.app
```

## Action checklist

@use checklist
@background dots

- [x] Prefer blocks checked
- [ ] Read-only safe checked
- [ ] Backup first checked

## Save this **Terraform** note

@use title
@background field

Know list, show, mv, rm, and import without guessing

@button Bookmark for later

```caption
Inspect state read-only first, back up before any move, and prefer declarative blocks in code.

Know list, show, mv, rm, and import without guessing

#terraformstate #clicheatsheet
```
