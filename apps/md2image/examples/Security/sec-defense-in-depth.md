---
app: md2image
version: 1
title: Defense in Depth: Never Rely on One Wall
sizes: carousel, slide
theme: dark
accent: "#d945bf"
background: plain
font: bold
---

# Defense in Depth: Never Rely on One **Wall**

@use title
@label Security

Stack edge WAF, auth checks, RLS, and least-privilege roles

## Copy-paste pattern

@use code
@background dots

```text
Layer 1: WAF + TLS + rate limits
Layer 2: Auth + ownership checks
Layer 3: Strict input validation
Layer 4: DB RLS + least-privilege role
Layer 5: Audit logs + alerts
```

## Three things to remember

@use cards

- :clock: One bug != breach: Layered guards catch mistakes
- :refresh-cw: Simple layers: Prefer boring proven defaults
- :eye: Test seams: Verify inner guards fail closed

## Before you ship

@use checklist
@background dots

- [x] One bug != breach checked
- [ ] Simple layers checked
- [ ] Test seams checked

## Save this **Security** note

@use title
@background field

Stack edge WAF, auth checks, RLS, and least-privilege roles

@button Bookmark for later

```caption
Assume any single security control can fail and verify the next layer limits the blast radius.

Stack edge WAF, auth checks, RLS, and least-privilege roles

#defenseindepth #securitylayers
```
