---
app: md2image
version: 1
title: Run Five-Second Smoke Tests After Every Deploy
sizes: carousel
theme: dark
accent: "#52dde0"
background: glow
font: bold
---

# Run Five-Second Smoke Tests After Every **Deploy**

@use title
@label Testing

Verify live routing, TLS, auth, and DB right after rollout

## Key takeaways

@use cards
@background plain

- :check: Real env truth: Catches missing prod env vars immediately
- :circle-check: Keep safe: Read-only checks or dedicated canary org
- :layers: Fast run: Under 15 seconds post-switch

## Quick reference

@use code

```text
1. GET /readyz returns 200
2. Public landing page loads with valid TLS
3. Core authenticated read returns expected shape
4. Fail -> trigger automatic rollback!
```

## Action checklist

@use checklist
@background plain

- [x] Real env truth checked
- [ ] Keep safe checked
- [ ] Fast run checked

## Save this **Testing** note

@use title
@background field

Verify live routing, TLS, auth, and DB right after rollout

@button Bookmark for later

```caption
Hit critical read-only endpoints immediately post-deploy so broken configs trigger instant rollback.

Verify live routing, TLS, auth, and DB right after rollout

#postdeploysmoketest #canary
```
