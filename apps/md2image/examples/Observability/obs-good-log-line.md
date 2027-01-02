---
app: md2image
version: 1
title: Anatomy of a Great Structured Log Line
sizes: instagram, linkedin
theme: dark
accent: "#e54366"
background: gradient
font: mono
---

# Anatomy of a Great Structured Log **Line**

@use title
@label Observability

Include event, requestId, latency, entity ID, and error code

## Key takeaways

@use cards
@background plain

- :layers: Stable event key: Easy to aggregate counts cleanly
- :gauge: Zero secrets: Redact tokens, cookies, and emails
- :clock: Flat schema: Keep keys consistent across services

## Quick reference

@use code

```json
{
  "level": "error", "event": "pdf_export_failed",
  "reqId": "r_91", "durationMs": 4120, "code": "TIMEOUT"
}
```

## Action checklist

@use checklist
@background plain

- [x] Stable event key checked
- [ ] Zero secrets checked
- [ ] Flat schema checked

## Save this **Observability** note

@use title
@background field

Include event, requestId, latency, entity ID, and error code

@button Bookmark for later

```caption
One JSON line should answer who, what, where, and how long without digging elsewhere.

Include event, requestId, latency, entity ID, and error code

#structuredloganatomy #json
```
