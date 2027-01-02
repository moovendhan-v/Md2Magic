---
app: md2image
version: 1
title: Prevent Costly Mistakes with AWS SCPs
sizes: linkedin, carousel
theme: light
accent: "#25a247"
background: dots
font: clean
---

# Prevent Costly Mistakes with AWS **SCPs**

@use title
@label AWS

Lock down entire AWS accounts from a root org policy

## Copy-paste pattern

@use code
@background plain

```json
{
  "Effect": "Deny",
  "Action": "cloudtrail:StopLogging",
  "Resource": "*"
}
```

## Three things to remember

@use cards

- :refresh-cw: Applies to root too: Even account admins obey SCPs
- :eye: Allow-list regions: Stop stray resources in unused zones
- :tag: Test in sandbox OU: Never attach untested SCP at root

## Before you ship

@use checklist
@background plain

- [x] Applies to root too checked
- [ ] Allow-list regions checked
- [ ] Test in sandbox OU checked

## Save this **AWS** note

@use title
@background field

Lock down entire AWS accounts from a root org policy

@button Bookmark for later

```caption
Use Service Control Policies to block disabling CloudTrail, public S3 buckets, or unapproved regions.

Lock down entire AWS accounts from a root org policy

#awsscp #organizations #guardrails
```
