---
app: md2image
version: 1
title: Map gRPC Status Codes to HTTP Cleanly
sizes: linkedin, carousel
theme: light
accent: "#c9a51d"
background: corner
font: clean
---

# Map gRPC Status Codes to HTTP **Cleanly**

@use title
@label APIs

Keep gateway error translations predictable across stacks

## Copy-paste pattern

@use code
@background plain

```text
INVALID_ARGUMENT -> 400 | UNAUTHENTICATED -> 401
PERMISSION_DENIED -> 403 | NOT_FOUND -> 404
RESOURCE_EXHAUSTED -> 429 | UNAVAILABLE -> 503
```

## Three things to remember

@use cards

- :gauge: Consistent UI: Browser apps see familiar HTTP codes
- :clock: Retry rules: Retry UNAVAILABLE cleanly with backoff
- :refresh-cw: Rich details: Attach structured error metadata

## Before you ship

@use checklist
@background plain

- [x] Consistent UI checked
- [ ] Retry rules checked
- [ ] Rich details checked

## Save this **APIs** note

@use title
@background field

Keep gateway error translations predictable across stacks

@button Bookmark for later

```caption
One quick lookup table translating gRPC codes into accurate REST HTTP status codes.

Keep gateway error translations predictable across stacks

#grpcstatuscodes #httpmapping
```
