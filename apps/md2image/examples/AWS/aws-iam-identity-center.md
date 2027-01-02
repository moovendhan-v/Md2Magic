---
app: md2image
version: 1
title: Stop Sharing IAM Users with Identity Center
sizes: github, blog
theme: dark
accent: "#e0de52"
background: glow
font: bold
---

# Stop Sharing IAM Users with Identity **Center**

@use title
@label AWS

Use short-lived SSO roles for human AWS console access

## Key takeaways

@use cards
@background plain

- :check: Instant offboard: Disable one SSO user, access vanishes
- :circle-check: Least privilege: Separate ReadOnly and Admin permission sets
- :layers: CLI friendly: Use aws sso login seamlessly

## Quick reference

@use code

```text
Old: IAM user + permanent access keys on laptop
New: SSO login + MFA + 1-8h role credentials
```

## Action checklist

@use checklist
@background plain

- [x] Instant offboard checked
- [ ] Least privilege checked
- [ ] CLI friendly checked

## Save this **AWS** note

@use title
@background field

Use short-lived SSO roles for human AWS console access

@button Bookmark for later

```caption
Replace long-lived IAM user passwords and static keys with IAM Identity Center SSO and MFA.

Use short-lived SSO roles for human AWS console access

#iamidentitycenter #awssso #noiamusers
```
