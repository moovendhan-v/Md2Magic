---
app: md2image
version: 1
title: Enable Automatic KMS Key Rotation
sizes: carousel, slide
theme: light
accent: "#23799a"
background: paper
font: clean
---

# Enable Automatic KMS Key **Rotation**

@use title
@label AWS

Rotate customer-managed encryption keys annually free

## Copy-paste pattern

@use code
@background plain

```hcl
enable_key_rotation = true
```

## Three things to remember

@use cards

- :circle-check: Zero re-encrypt: KMS keeps prior key material automatically
- :layers: Scope admins: Separate key admin from key usage roles
- :gauge: Alias clearly: Name alias/app-prod-data consistently

## Before you ship

@use checklist
@background plain

- [x] Zero re-encrypt checked
- [ ] Scope admins checked
- [ ] Alias clearly checked

## Save this **AWS** note

@use title
@background field

Rotate customer-managed encryption keys annually free

@button Bookmark for later

```caption
Turn on automatic annual key rotation so old ciphertexts remain decryptable with zero downtime.

Rotate customer-managed encryption keys annually free

#awskmsrotation #cmk #encryption
```
