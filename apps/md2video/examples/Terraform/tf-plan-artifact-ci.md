---
app: md2video
version: 1
title: Save Exact terraform plan in CI
format: wide
theme: dark
accent: "#4f30cf"
transition: wipe
voice: am_michael
music: none
---

# Save Exact terraform plan in CI

@use title

Apply only the reviewed plan file, never re-plan live

@say Generate tfplan on pull requests or pre-apply jobs and execute that exact artifact on approval.

## Key points to watch

@use cards

- :activity: No surprises: What reviewers saw is what applies
- :check: Lock file check: Fail if state moved since plan
- :circle-check: Encrypt artifact: Plans can contain sensitive values

@say No surprises, What reviewers saw is what applies
@say Lock file check, Fail if state moved since plan
@say Encrypt artifact, Plans can contain sensitive values

## Practical example

@use terminal

```console
$ terraform plan -out=tfplan
$ terraform apply tfplan
```

@say Apply only the reviewed plan file, never re-plan live

## Rollout checklist

@use checklist

- [x] No surprises verified in staging
- [ ] Lock file check verified in staging
- [ ] Encrypt artifact verified in staging

@say Confirm no surprises and lock file check before shipping.
