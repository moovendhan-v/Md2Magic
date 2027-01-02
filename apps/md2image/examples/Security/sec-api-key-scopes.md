---
app: md2image
version: 1
title: Design Granular Scopes for Developer APIs
sizes: instagram, linkedin
theme: light
accent: "#1e30be"
background: grid
font: narrow
---

# Design Granular Scopes for Developer **APIs**

@use title
@label Security

Let users create read-only keys instead of full admin keys

## Key takeaways

@use cards
@background plain

- :activity: Default minimal: Pre-select least scopes in key UI
- :check: Allow IP list: Optional CIDR restriction for enterprises
- :circle-check: Track lastUsed: Help admins revoke stale keys safely

## Quick reference

@use code

```text
orders:read    invoices:read    webhooks:write
Check exact scope inside every route handler!
```

## Action checklist

@use checklist
@background plain

- [x] Default minimal checked
- [ ] Allow IP list checked
- [ ] Track lastUsed checked

## Save this **Security** note

@use title
@background field

Let users create read-only keys instead of full admin keys

@button Bookmark for later

```caption
Offer resource:action scopes so customer scripts never hold unnecessary delete powers.

Let users create read-only keys instead of full admin keys

#apikeyscopes #leastprivilege #saas
```
