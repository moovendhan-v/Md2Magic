---
app: md2image
version: 1
title: Secure Terraform CI Pipeline Blueprint
sizes: carousel, slide
theme: dark
accent: "#22d3c3"
background: dots
font: mono
---

# Secure Terraform CI Pipeline **Blueprint**

@use title
@label Terraform

Combine fmt, validate, tflint, Trivy, plan, and OIDC apply

## Copy-paste pattern

@use code
@background plain

```text
PR:   fmt -> validate -> tflint -> trivy -> plan
Main: approved OIDC apply saved tfplan
```

## Three things to remember

@use cards

- :file-text: Zero static keys: Authenticate AWS with GitHub OIDC
- :activity: Separate roles: Read-only plan role, write apply role
- :check: Artifact safety: Delete old tfplan artifacts quickly

## Before you ship

@use checklist
@background plain

- [x] Zero static keys checked
- [ ] Separate roles checked
- [ ] Artifact safety checked

## Save this **Terraform** note

@use title
@background field

Combine fmt, validate, tflint, Trivy, plan, and OIDC apply

@button Bookmark for later

```caption
Run read-only plan checks on pull requests and restrict apply strictly to protected main runs.

Combine fmt, validate, tflint, Trivy, plan, and OIDC apply

#terraformciblueprint #oidc #trivy
```
