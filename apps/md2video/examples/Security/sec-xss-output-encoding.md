---
app: md2video
version: 1
title: Stop XSS with Context-Aware Escaping
format: wide
theme: dark
accent: "#5459de"
transition: sheet
voice: af_heart
music: none
---

# Stop XSS with Context-Aware Escaping

@use title

Avoid dangerouslySetInnerHTML on untrusted user content

@say Trust framework auto-escaping and sanitize HTML explicitly with DOMPurify only when rich text is required.

## Key points to watch

@use cards

- :gauge: Escape default: React JSX escapes text automatically
- :clock: Check href: Block javascript: URLs in user links
- :refresh-cw: Layer CSP: Add strict Content-Security-Policy too

@say Escape default, React JSX escapes text automatically
@say Check href, Block javascript, URLs in user links
@say Layer CSP, Add strict Content-Security-Policy too

## Practical example

@use code

```ts
import DOMPurify from "dompurify";
const safe = DOMPurify.sanitize(untrustedHtml);
```

@say Avoid dangerouslySetInnerHTML on untrusted user content

## Rollout checklist

@use checklist

- [x] Escape default verified in staging
- [ ] Check href verified in staging
- [ ] Layer CSP verified in staging

@say Confirm escape default and check href before shipping.
