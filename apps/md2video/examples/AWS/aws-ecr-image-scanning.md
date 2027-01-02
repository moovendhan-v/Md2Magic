---
app: md2video
version: 1
title: ECR Vulnerability Scanning
format: wide
theme: light
accent: "#b64411"
transition: dip
voice: bf_emma
music: none
---

# ECR Vulnerability Scanning

@use title

Catch critical container CVEs before ECS deploys

@say Enable Amazon ECR enhanced scanning and immutable image tags to keep vulnerable images out of prod.

## Key points to watch

@use cards

- :database: Immutable tags: Stop silent overwrites of :v1.2
- :server: Scan on push: Fail CI on critical CVEs
- :network: Lifecycle rule: Prune untagged old images

@say Immutable tags, Stop silent overwrites of ,v1.2
@say Scan on push, Fail CI on critical CVEs
@say Lifecycle rule, Prune untagged old images

## Practical example

@use code

```hcl
image_tag_mutability = "IMMUTABLE"
image_scanning_configuration {
  scan_on_push = true
}
```

@say Catch critical container CVEs before ECS deploys

## Rollout checklist

@use checklist

- [x] Immutable tags verified in staging
- [ ] Scan on push verified in staging
- [ ] Lifecycle rule verified in staging

@say Confirm immutable tags and scan on push before shipping.
