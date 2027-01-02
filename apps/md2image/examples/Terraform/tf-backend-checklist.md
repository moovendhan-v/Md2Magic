---
app: md2image
version: 1
title: Production S3 Backend Security Checklist
sizes: github, blog
theme: light
accent: "#679c0d"
background: glow
font: narrow
---

# Production S3 Backend Security **Checklist**

@use title
@label Terraform

Five settings every Terraform state bucket needs

## Key takeaways

@use cards
@background plain

- :tag: State holds secrets: Treat tfstate like a password vault
- :database: Prevent destroy: Guard bucket itself carefully
- :server: Access logs: Track every read of prod state

## Quick reference

@use code

```text
[x] SSE-KMS or AES256 encryption
[x] All 4 Public Access blocks ON
[x] Bucket versioning ENABLED
[x] State locking (DynamoDB or lockfile)
[x] Least-privilege IAM access
```

## Action checklist

@use checklist
@background plain

- [x] State holds secrets checked
- [ ] Prevent destroy checked
- [ ] Access logs checked

## Save this **Terraform** note

@use title
@background field

Five settings every Terraform state bucket needs

@button Bookmark for later

```caption
Encrypt state, block public access, turn on versioning, enable locking, and restrict IAM access.

Five settings every Terraform state bucket needs

#terraforms3backend #securitychecklist
```
