---
app: md2image
version: 1
title: How AWS IAM Evaluates Policies
sizes: carousel
theme: dark
accent: "#dd4043"
background: plain
font: bold
---

# How AWS IAM Evaluates **Policies**

@use title
@label AWS

Explicit deny always beats every allow rule

## Key takeaways

@use cards
@background dots

- :clock: Explicit deny: Overrides even AdministratorAccess
- :refresh-cw: Same-account vs cross: Cross-account needs both sides
- :eye: Boundaries cap: Maximum effective permissions

## Quick reference

@use code

```text
1. Explicit DENY anywhere -> STOP (denied)
2. Identity/Resource ALLOW required
3. Implicit DENY by default
```

## Action checklist

@use checklist
@background dots

- [x] Explicit deny checked
- [ ] Same-account vs cross checked
- [ ] Boundaries cap checked

## Save this **AWS** note

@use title
@background field

Explicit deny always beats every allow rule

@button Bookmark for later

```caption
Visual decision order for SCPs, permission boundaries, resource policies, and identity policies.

Explicit deny always beats every allow rule

#iamevaluation #explicitdeny #scp #aws
```
