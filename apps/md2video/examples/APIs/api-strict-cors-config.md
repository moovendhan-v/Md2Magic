---
app: md2video
version: 1
title: Build Clean Public vs Private APIs
format: wide
theme: light
accent: "#182d90"
transition: wipe
voice: bf_emma
music: none
---

# Build Clean Public vs Private APIs

@use title

Separate browser CORS endpoints from server-to-server APIs

@say Never expose privileged admin APIs broadly to browsers; keep origins explicit and minimal.

## Key points to watch

@use cards

- :network: Always Vary: Prevent cache serving wrong origin
- :save: No null origin: Never allow Origin: null
- :file-text: Minimal methods: Expose only verbs the UI calls

@say Always Vary, Prevent cache serving wrong origin
@say No null origin, Never allow Origin, null
@say Minimal methods, Expose only verbs the UI calls

## Practical example

@use code

```http
Access-Control-Allow-Origin: https://app.example.com
Vary: Origin
```

@say Separate browser CORS endpoints from server-to-server APIs

## Rollout checklist

@use checklist

- [x] Always Vary verified in staging
- [ ] No null origin verified in staging
- [ ] Minimal methods verified in staging

@say Confirm always vary and no null origin before shipping.
