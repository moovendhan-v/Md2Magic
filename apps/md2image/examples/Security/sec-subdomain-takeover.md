---
app: md2image
version: 1
title: Prevent Dangling DNS Subdomain Takeovers
sizes: carousel, blog
theme: light
accent: "#135cb4"
background: dots
font: narrow
---

# Prevent Dangling DNS Subdomain **Takeovers**

@use title
@label Security

Delete CNAME records immediately when retiring cloud apps

## Copy-paste pattern

@use code
@background plain

```text
Retire order:
1. Delete DNS CNAME record first
2. Then delete S3 bucket / app service
```

## Three things to remember

@use cards

- :refresh-cw: Cookie risk: Takeover steals parent-domain cookies
- :eye: Audit quarterly: Check every CNAME resolves to active app
- :tag: Claim check: Monitor unauthorized TLS cert issuance

## Before you ship

@use checklist
@background plain

- [x] Cookie risk checked
- [ ] Audit quarterly checked
- [ ] Claim check checked

## Save this **Security** note

@use title
@background field

Delete CNAME records immediately when retiring cloud apps

@button Bookmark for later

```caption
Old DNS records pointing at deleted S3, Pages, or Heroku apps let attackers claim your subdomain.

Delete CNAME records immediately when retiring cloud apps

#subdomaintakeover #danglingdns
```
