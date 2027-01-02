---
app: md2image
version: 1
title: Essential HTTP Security Headers Kit
sizes: linkedin, x
theme: dark
accent: "#39d06c"
background: paper
font: bold
---

# Essential HTTP Security Headers **Kit**

@use title
@label Security

Copy-paste baseline headers for every production web app

## Step by step

@use steps
@background plain

1. One middleware: Apply globally across HTML and APIs
2. Check live: Verify with curl -sI https://yoursite
3. Tighten CSP: Layer script-src nonces next

## At a glance

@use code

```http
Strict-Transport-Security: max-age=31536000; includeSubDomains
X-Content-Type-Options: nosniff
Referrer-Policy: strict-origin-when-cross-origin
Content-Security-Policy: frame-ancestors 'none'
Permissions-Policy: camera=(), microphone=()
```

## Quick check

@use checklist
@background plain

- [x] One middleware checked
- [ ] Check live checked
- [ ] Tighten CSP checked

## Keep it **simple**

@use punch

```caption
Add five proven response headers to harden browsers against XSS, sniffing, and framing.

Copy-paste baseline headers for every production web app

#httpsecurityheaders #permissionspolicy
```
