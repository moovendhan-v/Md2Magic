---
app: md2video
version: 1
title: Roll out Content-Security-Policy safely
format: wide
theme: dark
accent: "#701a75"
transition: slide
voice: am_michael
music: none
---

# Roll out Content-Security-Policy safely

@use title

Block injected scripts without breaking your own app

@say A strict Content-Security-Policy tells the browser exactly which scripts, images, and APIs your page is allowed to load, cutting off most XSS exploits.

## Start in Report-Only mode

@use code

```http headers.http
Content-Security-Policy-Report-Only:
  default-src 'self';
  script-src 'self' 'nonce-rAnd0m';
  img-src 'self' https: data:;
  object-src 'none';
  frame-ancestors 'none';
```

@say Report-Only logs violations without blocking real users, letting you catch forgotten analytics or font domains safely.

## Tighten in four steps

@use steps

1. Enable Report-Only in production first.
2. Collect violation reports for a week.
3. Remove unsafe-inline by adding per-request nonces.
4. Switch to enforcing Content-Security-Policy.

@say Avoid unsafe-inline in script-src because it removes the main XSS protection CSP provides.

## High-value directives

@use cards

- :circle-x: object-src 'none': Blocks legacy plugin execution
- :eye: frame-ancestors 'none': Stops clickjacking iframes
- :check: default-src 'self': Safe fallback for unlisted resources

@say Pair CSP with proper output escaping — CSP is your safety net, not your only guard.
