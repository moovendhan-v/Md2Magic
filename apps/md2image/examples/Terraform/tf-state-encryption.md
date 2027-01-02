---
app: md2image
version: 1
title: Encrypt OpenTofu State Files Client-Side
sizes: square, linkedin
theme: dark
accent: "#35e99c"
background: plain
font: mono
---

# Encrypt OpenTofu State Files **Client-Side**

@use title
@label Terraform

Protect secrets in state even if the bucket leaks

## Step by step

@use steps
@background dots

1. Defense layer: Protects beyond bucket IAM policies
2. Plan files too: Encrypt saved tfplan artifacts
3. Rotate safely: Use fallback method blocks on rotation

## At a glance

@use code

```text
S3 bucket breach -> encrypted blob (unreadable without KMS)
```

## Quick check

@use checklist
@background dots

- [x] Defense layer checked
- [ ] Plan files too checked
- [ ] Rotate safely checked

## Keep it **simple**

@use punch

```caption
Enable client-side KMS state encryption in OpenTofu so raw tfstate never rests unencrypted.

Protect secrets in state even if the bucket leaks

#opentofustateencryption #kms
```
