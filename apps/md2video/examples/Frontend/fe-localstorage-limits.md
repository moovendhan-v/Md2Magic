---
app: md2video
version: 1
title: Know When Not to Use localStorage
format: wide
theme: dark
accent: "#4ddd4b"
transition: wipe
voice: af_heart
music: none
---

# Know When Not to Use localStorage

@use title

Never store auth tokens or megabyte caches in localStorage

@say Keep localStorage strictly for tiny non-sensitive UI preferences like theme or sidebar width.

## Key points to watch

@use cards

- :refresh-cw: XSS exposed: Any injected script reads everything
- :eye: Synchronous API: Blocks main thread on large strings
- :tag: Small cap: ~5MB quota per origin

@say XSS exposed, Any injected script reads everything
@say Synchronous API, Blocks main thread on large strings
@say Small cap, ~5MB quota per origin

## Practical example

@use code

```text
Good: theme ("dark"), sidebar ("collapsed")
Bad:  JWT access tokens, passwords, large API dumps
```

@say Never store auth tokens or megabyte caches in localStorage

## Rollout checklist

@use checklist

- [x] XSS exposed verified in staging
- [ ] Synchronous API verified in staging
- [ ] Small cap verified in staging

@say Confirm xss exposed and synchronous api before shipping.
