---
app: md2image
version: 1
title: Three Ways to Scope Multi-Tenant APIs
sizes: carousel, blog
theme: dark
accent: "#6be52e"
background: grid
font: bold
---

# Three Ways to Scope Multi-Tenant **APIs**

@use title
@label APIs

Pick path, subdomain, or token-derived tenant context

## Copy-paste pattern

@use code
@background plain

```text
1. Auth claim (safest): orgId inside verified session
2. Subdomain:           acme.app.example.com
3. Path prefix:         /v1/orgs/acme/projects
```

## Three things to remember

@use cards

- :eye: Zero spoofing: Check user membership on every request
- :tag: RLS backup: Pair Postgres Row-Level Security
- :database: Clear logs: Tag every metric/log with tenantId

## Before you ship

@use checklist
@background plain

- [x] Zero spoofing checked
- [ ] RLS backup checked
- [ ] Clear logs checked

## Save this **APIs** note

@use title
@background field

Pick path, subdomain, or token-derived tenant context

@button Bookmark for later

```caption
Derive tenantId from verified auth claims whenever possible — never trust an unchecked header.

Pick path, subdomain, or token-derived tenant context

#multitenantapi #tenantid #saas
```
