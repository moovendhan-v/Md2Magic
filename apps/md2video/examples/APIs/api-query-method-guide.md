---
app: md2video
version: 1
title: Understand the HTTP QUERY Method
format: tall
theme: light
accent: "#c98f1d"
transition: fade
voice: bf_emma
music: none
---

# Understand the HTTP QUERY Method

@use title

Send safe, cacheable search requests with a body

@say Use safe idempotent search semantics when complex filters outgrow URL query string length.

## Why it matters

@use cards

- :eye: Safe + body: Avoids giant encoded URLs
- :tag: PII cleaner: Filters stay out of proxy access logs
- :database: Support check: Verify client and proxy compatibility

@say Safe + body, Avoids giant encoded URLs
@say PII cleaner, Filters stay out of proxy access logs
@say Support check, Verify client and proxy compatibility

## Quick snippet

@use code

```http
QUERY /v1/orders
Content-Type: application/json

{ "status": ["paid"], "minTotal": 500 }
```

@say Use safe idempotent search semantics when complex filters outgrow URL query string length.

## The takeaway

@use words

Send safe, cacheable search requests with a body

@say Keep understand the http query method simple, repeatable, and verified in CI.
