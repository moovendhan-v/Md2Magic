---
app: md2image
version: 1
title: Four Terraform Lifecycle Rules Cheat Sheet
sizes: linkedin, x
theme: light
accent: "#4628bd"
background: corner
font: narrow
---

# Four Terraform Lifecycle Rules Cheat **Sheet**

@use title
@label Terraform

Keep create_before_destroy, prevent_destroy, ignore, replace clear

## Step by step

@use steps
@background plain

1. Zero downtime: Critical for ALBs and launch templates
2. Data guard: Always on RDS, S3, and KMS keys
3. Minimal ignore: Document reason beside every entry

## At a glance

@use code

```text
create_before_destroy -> zero-downtime replacement
prevent_destroy       -> block accidental deletes
ignore_changes        -> let autoscalers own field
replace_triggered_by  -> force rebuild on hash change
```

## Quick check

@use checklist
@background plain

- [x] Zero downtime checked
- [ ] Data guard checked
- [ ] Minimal ignore checked

## Keep it **simple**

@use punch

```caption
One scannable visual card covering all four lifecycle meta-arguments and when to use each.

Keep create_before_destroy, prevent_destroy, ignore, replace clear

#terraformlifecycle #cheatsheet
```
