---
app: md2video
version: 1
title: Respect HTTP Idempotency Semantics
format: wide
theme: dark
accent: "#39d058"
transition: dip
voice: am_michael
music: none
---

# Respect HTTP Idempotency Semantics

@use title

Make PUT and DELETE return predictable results on retry

@say Ensure repeating the same PUT or DELETE leaves server state identical every single time.

## Key points to watch

@use cards

- :save: Safe retries: Proxies and SDKs expect it
- :file-text: 404 vs 204: Decide consistent repeat DELETE contract
- :activity: Document clearly: Note which POST routes accept keys

@say Safe retries, Proxies and SDKs expect it
@say 404 vs 204, Decide consistent repeat DELETE contract
@say Document clearly, Note which POST routes accept keys

## Practical example

@use code

```text
GET    -> safe & idempotent
PUT    -> idempotent replace
DELETE -> idempotent remove
POST   -> use Idempotency-Key
```

@say Make PUT and DELETE return predictable results on retry

## Rollout checklist

@use checklist

- [x] Safe retries verified in staging
- [ ] 404 vs 204 verified in staging
- [ ] Document clearly verified in staging

@say Confirm safe retries and 404 vs 204 before shipping.
