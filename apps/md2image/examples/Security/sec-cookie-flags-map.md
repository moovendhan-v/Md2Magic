---
app: md2image
version: 1
title: Secure Cookie Attributes Cheat Sheet
sizes: carousel
theme: dark
accent: "#315ce3"
background: grid
font: mono
---

# Secure Cookie Attributes Cheat **Sheet**

@use title
@label Security

Visual guide to HttpOnly, Secure, SameSite, Path, and Max-Age

## Key takeaways

@use cards
@background plain

- :eye: Add __Host-: Locks cookie to exact origin host
- :tag: Short Max-Age: Limit window of any leaked cookie
- :database: Clear exact: Match Path/Domain when logging out

## Quick reference

@use code

```text
HttpOnly -> blocks JS document.cookie access
Secure   -> HTTPS only
SameSite -> Lax blocks cross-site POST CSRF
Path=/   -> explicit scope
```

## Action checklist

@use checklist
@background plain

- [x] Add __Host- checked
- [ ] Short Max-Age checked
- [ ] Clear exact checked

## Save this **Security** note

@use title
@background field

Visual guide to HttpOnly, Secure, SameSite, Path, and Max-Age

@button Bookmark for later

```caption
Set every cookie attribute deliberately on login cookies so browsers enforce strong protections.

Visual guide to HttpOnly, Secure, SameSite, Path, and Max-Age

#cookieattributes #httponly #samesite #secure
```
