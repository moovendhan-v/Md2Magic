---
app: md2video
version: 1
title: Prevent ReDoS Catastrophic Backtracking
format: wide
theme: light
accent: "#b97618"
transition: sheet
voice: bm_george
music: none
---

# Prevent ReDoS Catastrophic Backtracking

@use title

Avoid nested quantifiers on untrusted user strings

@say Replace vulnerable exponential regexes with simple linear checks or safe validator libraries.

## Key points to watch

@use cards

- :file-text: Event loop freeze: One bad string stalls Node.js
- :activity: Length cap: Limit input size before regex matching
- :check: Use RE2 or Zod: Prefer linear-time validators

@say Event loop freeze, One bad string stalls Node.js
@say Length cap, Limit input size before regex matching
@say Use RE2 or Zod, Prefer linear-time validators

## Practical example

@use diff

```diff
-const bad = /^([a-z]+)+$/;
+const good = /^[a-z]+$/;
```

@say Avoid nested quantifiers on untrusted user strings

## Rollout checklist

@use checklist

- [x] Event loop freeze verified in staging
- [ ] Length cap verified in staging
- [ ] Use RE2 or Zod verified in staging

@say Confirm event loop freeze and length cap before shipping.
