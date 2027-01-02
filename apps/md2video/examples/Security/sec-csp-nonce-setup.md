---
app: md2video
version: 1
title: Generate Per-Request CSP Nonces
format: square
theme: light
accent: "#b21563"
transition: cut
voice: bf_emma
music: none
---

# Generate Per-Request CSP Nonces

@use title

Allow your own inline scripts without unsafe-inline

@say Create a fresh random nonce per response and match it on trusted script tags and CSP headers.

## Practical example

@use code

```ts
const nonce = crypto.randomBytes(16).toString("base64");
res.setHeader("Content-Security-Policy", `script-src 'nonce-${nonce}'`);
```

@say Allow your own inline scripts without unsafe-inline

## Step by step

@use steps

1. Fresh every hit: Baseline current behavior first.
2. Match tag: Make the smallest safe change.
3. Test strict: Monitor after rollout.

@say Start by checking fresh every hit.
@say Apply match tag carefully.
@say Finish with test strict and watch metrics.

## Remember this

@use cards

- :database: Fresh every hit: Never reuse one static nonce
- :server: Match tag: Pass nonce attribute to template scripts
- :network: Test strict: Verify zero browser console violations

@say Fresh every hit, Never reuse one static nonce
@say Match tag, Pass nonce attribute to template scripts
@say Test strict, Verify zero browser console violations
