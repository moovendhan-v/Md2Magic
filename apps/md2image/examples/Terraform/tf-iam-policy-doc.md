---
app: md2image
version: 1
title: Write IAM Policies with data aws_iam_policy_document
sizes: linkedin, carousel
theme: dark
accent: "#bed73c"
background: grid
font: bold
---

# Write IAM Policies with data **aws_iam_policy_document**

@use title
@label Terraform

Stop escaping brittle JSON heredocs inside HCL

## Copy-paste pattern

@use code
@background plain

```hcl
data "aws_iam_policy_document" "s3_read" {
  statement {
    actions   = ["s3:GetObject"]
    resources = ["${aws_s3_bucket.app.arn}/*"]
  }
}
```

## Three things to remember

@use cards

- :eye: Catch typos: Terraform validates structure before apply
- :tag: Zero JSON quotes: Clean readable PR diffs
- :database: Merge cleanly: Compose base + override docs easily

## Before you ship

@use checklist
@background plain

- [x] Catch typos checked
- [ ] Zero JSON quotes checked
- [ ] Merge cleanly checked

## Save this **Terraform** note

@use title
@background field

Stop escaping brittle JSON heredocs inside HCL

@button Bookmark for later

```caption
Use native aws_iam_policy_document data sources for syntax checks, interpolation, and clean diffs.

Stop escaping brittle JSON heredocs inside HCL

#awsiampolicydocument #iamhcl
```
