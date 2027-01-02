---
app: md2image
version: 1
title: Opaque Session IDs vs Stateless JWTs
sizes: instagram, linkedin
theme: light
accent: "#7e16bb"
background: gradient
font: clean
---

# Opaque Session IDs vs Stateless **JWTs**

@use title
@label Security

Pick instant revocation vs stateless horizontal checks

## Key takeaways

@use cards
@background plain

- :server: Web apps win: HttpOnly opaque session is often simpler
- :network: Microservices: JWT shines for short-lived edge claims
- :save: Short TTL: Keep JWTs 5-15 min if used

## Quick reference

@use code

```text
Opaque session: instant revoke, tiny cookie, 1 lookup
JWT token:      no DB hit, harder immediate revoke
```

## Action checklist

@use checklist
@background plain

- [x] Web apps win checked
- [ ] Microservices checked
- [ ] Short TTL checked

## Save this **Security** note

@use title
@background field

Pick instant revocation vs stateless horizontal checks

@button Bookmark for later

```caption
Opaque DB/Redis sessions revoke in 1ms; JWTs trade easy scaling for tricky instant logout.

Pick instant revocation vs stateless horizontal checks

#jwtvsopaquesession #auth
```
