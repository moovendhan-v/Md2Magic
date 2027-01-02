---
app: md2image
version: 1
title: Catch Provider Bugs Early with tflint
sizes: story, instagram
theme: light
accent: "#41a716"
background: paper
font: narrow
---

# Catch Provider Bugs Early with **tflint**

@use title
@label Terraform

Lint instance types, deprecated args, and unused vars

## Step by step

@use steps
@background plain

1. Catches typos: Flags invalid t3.smal before AWS call
2. Unused checks: Spot dead variables and locals
3. Zero creds: Fast static run on every pull request

## At a glance

@use terminal

```console
$ tflint --init && tflint --recursive
```

## Quick check

@use checklist
@background plain

- [x] Catches typos checked
- [ ] Unused checks checked
- [ ] Zero creds checked

## Keep it **simple**

@use punch

```caption
Run tflint with AWS ruleset in CI alongside fmt and validate for stronger static checks.

Lint instance types, deprecated args, and unused vars

#tflint #terraformlint #ci
```
