---
app: md2image
version: 1
title: HTTP Methods Semantics Cheat Sheet
sizes: instagram, linkedin
theme: light
accent: "#9e2f1f"
background: paper
font: clean
---

# HTTP Methods Semantics Cheat **Sheet**

@use title
@label APIs

Know safe and idempotent guarantees for every verb

## Key takeaways

@use cards
@background plain

- :circle-check: Proxy respect: Safe GETs are cacheable automatically
- :layers: Retry safe: Idempotent verbs handle network drops
- :gauge: 201 Created: Include Location header on POST

## Quick reference

@use code

```text
GET/HEAD: safe + idempotent    PUT:    idempotent replace
DELETE:   idempotent remove    PATCH:  partial update
POST:     create / action      OPTIONS: preflight
```

## Action checklist

@use checklist
@background plain

- [x] Proxy respect checked
- [ ] Retry safe checked
- [ ] 201 Created checked

## Save this **APIs** note

@use title
@background field

Know safe and idempotent guarantees for every verb

@button Bookmark for later

```caption
Quick reference covering GET, HEAD, POST, PUT, PATCH, DELETE, and OPTIONS behavior.

Know safe and idempotent guarantees for every verb

#httpmethods #safeidempotent #rest
```
