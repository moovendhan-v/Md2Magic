---
app: md2image
version: 1
title: Avoid local-exec Provisioners When Possible
sizes: story, instagram
theme: dark
accent: "#6430cf"
background: corner
font: bold
---

# Avoid local-exec Provisioners When **Possible**

@use title
@label Terraform

Keep Terraform declarative instead of flaky shell scripts

## Step by step

@use steps
@background plain

1. Hidden side effects: Provisioners fail drift tracking
2. Hard to test: Depends on runner tools installed
3. Always idempotent: Handle reruns safely if forced

## At a glance

@use code

```text
Good: native provider resource or CI job
Last resort: terraform_data + local-exec (idempotent only)
```

## Quick check

@use checklist
@background plain

- [x] Hidden side effects checked
- [ ] Hard to test checked
- [ ] Always idempotent checked

## Keep it **simple**

@use punch

```caption
Skip fragile remote-exec/local-exec hacks; prefer native resources, user_data, or CI deploy steps.

Keep Terraform declarative instead of flaky shell scripts

#localexecantipattern #terraformdata
```
