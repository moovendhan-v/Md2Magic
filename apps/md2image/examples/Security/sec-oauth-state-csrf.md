---
app: md2image
version: 1
title: Always Verify OAuth2 state Parameter
sizes: carousel, slide
theme: dark
accent: "#751eeb"
background: paper
font: mono
---

# Always Verify OAuth2 state **Parameter**

@use title
@label Security

Stop attackers linking their account to a victim's browser

## Copy-paste pattern

@use code
@background plain

```text
1. Start login -> save random state in HttpOnly cookie
2. Callback arrives -> compare query.state === cookie
3. Delete cookie immediately after use
```

## Three things to remember

@use cards

- :database: Bind session: Stops login-CSRF account confusion
- :server: Verify nonce: Check ID token nonce on OIDC too
- :network: Exact URI: Disallow open wildcard redirect paths

## Before you ship

@use checklist
@background plain

- [x] Bind session checked
- [ ] Verify nonce checked
- [ ] Exact URI checked

## Save this **Security** note

@use title
@background field

Stop attackers linking their account to a victim's browser

@button Bookmark for later

```caption
Generate a random unguessable state value per login start and check exact match on callback.

Stop attackers linking their account to a victim's browser

#oauthstate #logincsrf #oidc
```
