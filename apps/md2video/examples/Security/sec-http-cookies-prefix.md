---
app: md2video
version: 1
title: Use __Host- Cookie Prefixes
format: square
theme: dark
accent: "#a943e5"
transition: circle
voice: af_heart
music: none
---

# Use __Host- Cookie Prefixes

@use title

Guarantee cookies stay HTTPS-only and domain-locked

@say Prefix session cookies with __Host- so browsers enforce Secure, Path=/, and no Domain attribute.

## Practical example

@use code

```http
Set-Cookie: __Host-sid=abc; Secure; HttpOnly; SameSite=Lax; Path=/
```

@say Guarantee cookies stay HTTPS-only and domain-locked

## Step by step

@use steps

1. Stops subdomain injection: Baseline current behavior first.
2. Browser enforced: Make the smallest safe change.
3. HTTPS required: Monitor after rollout.

@say Start by checking stops subdomain injection.
@say Apply browser enforced carefully.
@say Finish with https required and watch metrics.

## Remember this

@use cards

- :refresh-cw: Stops subdomain injection: Sibling hosts cannot spoof
- :eye: Browser enforced: Hard guarantee beyond app code
- :tag: HTTPS required: Works seamlessly on localhost too

@say Stops subdomain injection, Sibling hosts cannot spoof
@say Browser enforced, Hard guarantee beyond app code
@say HTTPS required, Works seamlessly on localhost too
