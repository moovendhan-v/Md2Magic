---
app: md2image
version: 1
title: Security Groups vs NACLs Cheat Sheet
sizes: carousel, blog
theme: dark
accent: "#34bed5"
background: paper
font: bold
---

# Security Groups vs NACLs Cheat **Sheet**

@use title
@label AWS

Know stateful instance firewalls vs stateless subnet walls

## Copy-paste pattern

@use code
@background plain

```text
Security Group: stateful, allow-only, ENI level
NACL:           stateless, allow+deny, subnet level
```

## Three things to remember

@use cards

- :database: Return traffic: SGs auto-allow replies; NACLs need ephemeral
- :server: Explicit deny: Only NACLs can block a specific IP range
- :network: Rule order: NACLs stop at lowest matching rule number

## Before you ship

@use checklist
@background plain

- [x] Return traffic checked
- [ ] Explicit deny checked
- [ ] Rule order checked

## Save this **AWS** note

@use title
@background field

Know stateful instance firewalls vs stateless subnet walls

@button Bookmark for later

```caption
Use Security Groups for almost every rule and reserve NACLs for explicit subnet-level IP blocks.

Know stateful instance firewalls vs stateless subnet walls

#securitygroupvsnacl #awsfirewall
```
