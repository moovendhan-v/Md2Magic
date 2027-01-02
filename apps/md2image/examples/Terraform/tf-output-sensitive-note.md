---
app: md2image
version: 1
title: Remember: sensitive Doesn't Encrypt State
sizes: github, blog
theme: light
accent: "#a06a13"
background: plain
font: clean
---

# Remember: sensitive Doesn't Encrypt **State**

@use title
@label Terraform

Keep real secrets out of Terraform outputs and variables

## Key takeaways

@use cards
@background dots

- :save: Better pattern: Pass Secrets Manager ARN, not secret text
- :file-text: Lock bucket: Treat state read access like prod admin
- :activity: Use ephemeral: Modern Terraform avoids state writes

## Quick reference

@use code

```text
sensitive = true -> hides CLI print ONLY
Plaintext still stored inside terraform.tfstate!
```

## Action checklist

@use checklist
@background dots

- [x] Better pattern checked
- [ ] Lock bucket checked
- [ ] Use ephemeral checked

## Save this **Terraform** note

@use title
@background field

Keep real secrets out of Terraform outputs and variables

@button Bookmark for later

```caption
Hiding output text in terminal logs still leaves plaintext inside S3 state files.

Keep real secrets out of Terraform outputs and variables

#terraformsensitivetrap #tfstate
```
