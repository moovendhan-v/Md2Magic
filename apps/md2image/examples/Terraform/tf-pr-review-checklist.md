---
app: md2image
version: 1
title: Terraform PR Review Checklist
sizes: carousel, blog
theme: light
accent: "#19ae8e"
background: dots
font: clean
---

# Terraform PR Review **Checklist**

@use title
@label Terraform

Catch destroys, public ingress, and IAM wildcards fast

## Copy-paste pattern

@use code
@background plain

```text
1. Any unexpected destroy or replace (-/+)?
2. Any 0.0.0.0/0 on non-HTTPS ports?
3. Any IAM Action/Resource "*"?
4. Are stateful DBs protected?
5. Are tags and encryption set?
6. Does fmt/validate/scan pass?
```

## Three things to remember

@use cards

- :refresh-cw: Read plans closely: Look for red minus lines first
- :eye: Never blind LGTM: Small typo can wipe prod VPC
- :tag: Automate 80%: Let Trivy/Checkov flag obvious risks

## Before you ship

@use checklist
@background plain

- [x] Read plans closely checked
- [ ] Never blind LGTM checked
- [ ] Automate 80% checked

## Save this **Terraform** note

@use title
@background field

Catch destroys, public ingress, and IAM wildcards fast

@button Bookmark for later

```caption
Six high-signal checks to run on every infrastructure pull request before approving apply.

Catch destroys, public ingress, and IAM wildcards fast

#terraformprreview #checklist
```
