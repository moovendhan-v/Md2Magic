---
app: md2image
version: 1
title: Lock Down S3 with Block Public Access
sizes: github, blog
theme: dark
accent: "#53e01f"
background: corner
font: mono
---

# Lock Down S3 with Block Public **Access**

@use title
@label AWS

Enforce account-wide private buckets in one setting

## Key takeaways

@use cards
@background plain

- :network: Serve via CloudFront: Use OAC instead of public bucket
- :save: Defense default: Blocks accidental ACL mistakes
- :file-text: Audit weekly: Config rule flags any exception

## Quick reference

@use code

```hcl
block_public_acls       = true
block_public_policy     = true
ignore_public_acls      = true
restrict_public_buckets = true
```

## Action checklist

@use checklist
@background plain

- [x] Serve via CloudFront checked
- [ ] Defense default checked
- [ ] Audit weekly checked

## Save this **AWS** note

@use title
@background field

Enforce account-wide private buckets in one setting

@button Bookmark for later

```caption
Enable all four Block Public Access switches at both account and bucket levels.

Enforce account-wide private buckets in one setting

#s3blockpublicaccess #oac #awssecurity
```
