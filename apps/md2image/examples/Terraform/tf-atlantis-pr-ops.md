---
app: md2image
version: 1
title: Run Terraform Plans Right Inside PR Comments
sizes: instagram, linkedin
theme: dark
accent: "#e22857"
background: paper
font: mono
---

# Run Terraform Plans Right Inside PR **Comments**

@use title
@label Terraform

Standardize team infra deploys with Atlantis or CI runners

## Key takeaways

@use cards
@background plain

- :database: Visible history: Every apply tied to PR discussion
- :server: Locking built in: Prevents conflicting PRs colliding
- :network: No laptop creds: Short-lived OIDC inside runner

## Quick reference

@use code

```text
PR opened -> auto plan posted -> review -> approve -> apply
```

## Action checklist

@use checklist
@background plain

- [x] Visible history checked
- [ ] Locking built in checked
- [ ] No laptop creds checked

## Save this **Terraform** note

@use title
@background field

Standardize team infra deploys with Atlantis or CI runners

@button Bookmark for later

```caption
Generate plans automatically on PR open and require approval before applying merged changes.

Standardize team infra deploys with Atlantis or CI runners

#atlantis #terraformprworkflow #gitops
```
