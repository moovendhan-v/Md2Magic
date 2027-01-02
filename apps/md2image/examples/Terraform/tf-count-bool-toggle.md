---
app: md2image
version: 1
title: Conditional Resources with count = var.flag ? 1 : 0
sizes: carousel
theme: light
accent: "#991bac"
background: dots
font: narrow
---

# Conditional Resources with count = var.flag ? 1 : **0**

@use title
@label Terraform

Enable optional alarms or backups cleanly per environment

## Key takeaways

@use cards
@background plain

- :refresh-cw: Bool only: Use for_each for lists of named items
- :eye: Safe output: try(aws_cloudwatch_alarm.err[0].arn, null)
- :tag: Toggle clean: Off in dev, on in staging and prod

## Quick reference

@use code

```hcl
resource "aws_cloudwatch_alarm" "err" {
  count = var.enable_alerts ? 1 : 0
}
```

## Action checklist

@use checklist
@background plain

- [x] Bool only checked
- [ ] Safe output checked
- [ ] Toggle clean checked

## Save this **Terraform** note

@use title
@background field

Enable optional alarms or backups cleanly per environment

@button Bookmark for later

```caption
Use count ternary for on/off flags and one() or try() on outputs to stay null-safe.

Enable optional alarms or backups cleanly per environment

#terraformconditionalcount #toggle
```
