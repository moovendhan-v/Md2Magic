---
app: md2image
version: 1
title: API Keys vs OAuth2 vs JWT Sessions
sizes: linkedin, x
theme: light
accent: "#bf6212"
background: gradient
font: clean
---

# API Keys vs OAuth2 vs JWT **Sessions**

@use title
@label APIs

Pick the right authentication method for every caller

## Step by step

@use steps
@background plain

1. Match caller: Avoid forcing OAuth onto simple CLI bots
2. Least scope: Always limit permissions per token
3. Rotate easy: Support overlapping keys during swaps

## At a glance

@use code

```text
Browser web app  -> HttpOnly cookie session
Third-party app  -> OAuth2 + PKCE
Server-to-server -> Scoped API key or mTLS
```

## Quick check

@use checklist
@background plain

- [x] Match caller checked
- [ ] Least scope checked
- [ ] Rotate easy checked

## Keep it **simple**

@use punch

```caption
Use API keys for partner servers, OAuth2 for third-party delegation, and HttpOnly cookies for web apps.

Pick the right authentication method for every caller

#apikeyvsoauth2 #autharchitecture
```
