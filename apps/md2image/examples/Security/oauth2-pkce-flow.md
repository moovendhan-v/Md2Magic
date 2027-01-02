---
app: md2image
version: 1
title: Secure SPAs with OAuth2 + PKCE
sizes: carousel, slide
theme: dark
accent: "#be185d"
background: glow
font: bold
---

# Secure SPAs with<br>**OAuth2 + PKCE**

@use title
@label Auth Security

Stop putting access tokens in browser URL fragments

## How PKCE prevents code theft

@use diagram

```md2arch
diagram sequence
direction right

app "Browser / Mobile" [icon: mobile]
auth "Auth Server" [icon: auth0]

1. app -> auth : Login + code_challenge
2. auth -> app : Redirect with temp code
3. app -> auth : Code + code_verifier
4. auth -> app : Access token
```

## Generate the verifier and challenge

@use code

```ts pkce.ts
const verifier = crypto.randomUUID() + crypto.randomUUID();
const digest = await crypto.subtle.digest(
  "SHA-256",
  new TextEncoder().encode(verifier)
);
const challenge = base64Url(digest);
```

## Implicit vs Auth Code + PKCE

@use versus
@background plain

### Old Implicit Flow

- Token leaked in URL hash
- Saved in browser history
- Deprecated in OAuth 2.1

### Auth Code + PKCE

- Only short code in redirect
- Bound to secret verifier
- Works for SPAs and mobile

## OAuth2 checklist

@use checklist
@background plain

- [x] Use S256 challenge method (never plain)
- [x] Validate state parameter against CSRF
- [ ] Match exact redirect URIs (no wildcards)

## Retire **implicit flow**

@use title
@background field

Every browser, mobile, and CLI OAuth2 client should use Authorization Code with PKCE.

@button Save for your auth design

```caption
Even if an attacker intercepts an OAuth authorization code on redirect, they cannot exchange it without the secret code_verifier kept inside your client. Use PKCE everywhere and validate exact redirect URIs.

#oauth2 #security #auth #webdev
```
