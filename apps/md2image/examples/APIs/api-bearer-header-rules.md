---
app: md2image
version: 1
title: Send Tokens in Authorization Header, Never URLs
sizes: instagram, linkedin
theme: dark
accent: "#1fe0b0"
background: corner
font: mono
---

# Send Tokens in Authorization Header, Never **URLs**

@use title
@label APIs

Stop leaking JWTs into proxy logs and browser history

## Key takeaways

@use cards
@background plain

- :network: Zero URL leaks: Headers stay out of standard URL logs
- :save: HTTPS always: Never transmit tokens over plain HTTP
- :file-text: Redact in logs: Mask Authorization header globally

## Quick reference

@use code

```http
GET /v1/profile
Authorization: Bearer eyJhbGc...
```

## Action checklist

@use checklist
@background plain

- [x] Zero URL leaks checked
- [ ] HTTPS always checked
- [ ] Redact in logs checked

## Save this **APIs** note

@use title
@background field

Stop leaking JWTs into proxy logs and browser history

@button Bookmark for later

```caption
Query parameters get recorded in access logs and Referer headers — always use Authorization: Bearer.

Stop leaking JWTs into proxy logs and browser history

#authorizationbearer #tokeninurl #api
```
