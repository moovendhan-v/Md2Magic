---
app: md2image
version: 1
title: Validate Live API Replies Against OpenAPI
sizes: instagram, linkedin
theme: light
accent: "#1f30c7"
background: corner
font: narrow
---

# Validate Live API Replies Against **OpenAPI**

@use title
@label Testing

Catch missing fields and wrong types in integration tests

## Key takeaways

@use cards
@background plain

- :gauge: Zero doc drift: Docs stay truthful automatically
- :clock: Strict types: Catches string '42' vs number 42
- :refresh-cw: Fast check: Works inside normal integration suite

## Quick reference

@use code

```text
Request -> API -> assert status === 200 AND body matches schema
```

## Action checklist

@use checklist
@background plain

- [x] Zero doc drift checked
- [ ] Strict types checked
- [ ] Fast check checked

## Save this **Testing** note

@use title
@background field

Catch missing fields and wrong types in integration tests

@button Bookmark for later

```caption
Assert response JSON matches your published OpenAPI or Zod schema on every endpoint test.

Catch missing fields and wrong types in integration tests

#openapischemavalidation #apitest
```
