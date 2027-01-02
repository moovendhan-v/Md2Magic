---
app: md2video
version: 1
title: Bootstrap Terraform State Safely
format: wide
theme: dark
accent: "#d59e20"
transition: dip
voice: am_michael
music: none
---

# Bootstrap Terraform State Safely

@use title

Set up encrypted, versioned state buckets first

@say Separate state bucket creation from app stacks so your backend stays protected from destroys.

## Key points to watch

@use cards

- :circle-check: Prevent destroy: Add lifecycle prevent_destroy true
- :layers: Block public: Enable all four public access blocks
- :gauge: Encrypt always: Require SSE-KMS or AES256

@say Prevent destroy, Add lifecycle prevent_destroy true
@say Block public, Enable all four public access blocks
@say Encrypt always, Require SSE-KMS or AES256

## Practical example

@use code

```hcl
resource "aws_s3_bucket_versioning" "tf" {
  bucket = aws_s3_bucket.tfstate.id
  versioning_configuration { status = "Enabled" }
}
```

@say Set up encrypted, versioned state buckets first

## Rollout checklist

@use checklist

- [x] Prevent destroy verified in staging
- [ ] Block public verified in staging
- [ ] Encrypt always verified in staging

@say Confirm prevent destroy and block public before shipping.
