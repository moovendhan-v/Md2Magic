---
app: md2image
version: 1
title: Idempotency Key Edge Cases Matrix
sizes: github, blog
theme: dark
accent: "#d35e36"
background: paper
font: mono
---

# Idempotency Key Edge Cases **Matrix**

@use title
@label APIs

Handle concurrent, mismatched, and expired retries properly

## Key takeaways

@use cards
@background plain

- :database: Hash body: Detect accidental client key reuse
- :server: Expire clean: Retain keys 24-72 hours
- :network: Test parallel: Fire two identical POSTs simultaneously

## Quick reference

@use code

```text
New key:            execute & store response
Same key + body:    replay cached response
Same key + new body: return 422 conflict
Same key in-flight: return 409 retry shortly
```

## Action checklist

@use checklist
@background plain

- [x] Hash body checked
- [ ] Expire clean checked
- [ ] Test parallel checked

## Save this **APIs** note

@use title
@background field

Handle concurrent, mismatched, and expired retries properly

@button Bookmark for later

```caption
Four exact cases every payment or mutation endpoint should handle cleanly.

Handle concurrent, mismatched, and expired retries properly

#idempotencyedgecases #409 #422
```
