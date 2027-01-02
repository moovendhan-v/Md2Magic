---
app: md2image
version: 1
title: Automate Log Expiry in Terraform S3
sizes: linkedin, x
theme: light
accent: "#0e5b9a"
background: glow
font: clean
---

# Automate Log Expiry in Terraform **S3**

@use title
@label Terraform

Avoid paying forever for old CI artifacts and ALB logs

## Step by step

@use steps
@background plain

1. Zero buildup: Old artifacts clear automatically
2. Multipart cleanup: Abort incomplete uploads after 7 days
3. Match policy: Honor legal retention where required

## At a glance

@use code

```hcl
rule {
  id     = "expire-old"
  status = "Enabled"
  expiration { days = 90 }
}
```

## Quick check

@use checklist
@background plain

- [x] Zero buildup checked
- [ ] Multipart cleanup checked
- [ ] Match policy checked

## Keep it **simple**

@use punch

```caption
Attach aws_s3_bucket_lifecycle_configuration on every log and build-artifact bucket from day one.

Avoid paying forever for old CI artifacts and ALB logs

#s3lifecycleterraform #abortmultipart
```
