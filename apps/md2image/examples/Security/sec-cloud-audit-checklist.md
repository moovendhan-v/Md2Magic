---
app: md2image
version: 1
title: Monthly Cloud Security Hygiene Checklist
sizes: carousel, blog
theme: dark
accent: "#dc6d56"
background: glow
font: bold
---

# Monthly Cloud Security Hygiene **Checklist**

@use title
@label Security

Six quick checks to catch drift before it becomes news

## Copy-paste pattern

@use code
@background plain

```text
[x] Root MFA enabled & zero root access keys
[x] Zero unintended public S3 buckets or DBs
[x] Offboarded engineers removed everywhere
[x] High/Critical GuardDuty & CVE alerts cleared
```

## Three things to remember

@use cards

- :check: Automate checks: Use AWS Config / Security Hub rules
- :circle-check: Fast habit: 30 minutes monthly prevents major surprises
- :layers: Document fixes: Track exceptions with expiry dates

## Before you ship

@use checklist
@background plain

- [x] Automate checks checked
- [ ] Fast habit checked
- [ ] Document fixes checked

## Save this **Security** note

@use title
@background field

Six quick checks to catch drift before it becomes news

@button Bookmark for later

```caption
Run this lightweight review every month across AWS, GitHub, and production databases.

Six quick checks to catch drift before it becomes news

#cloudsecuritychecklist #awshygiene
```
