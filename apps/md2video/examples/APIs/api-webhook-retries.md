---
app: md2video
version: 1
title: Design Reliable Outbound Webhooks
format: tall
theme: dark
accent: "#82e52e"
transition: push
voice: am_michael
music: none
---

# Design Reliable Outbound Webhooks

@use title

Deliver partner webhooks with retries and event IDs

@say Retry non-2xx webhook targets with exponential backoff and include a stable id for deduplication.

## Why it matters

@use cards

- :server: Short timeout: Expect receivers to reply in 5 seconds
- :network: Sign payloads: Add HMAC timestamp header
- :save: Disable stale: Pause dead URLs after repeated failures

@say Short timeout, Expect receivers to reply in 5 seconds
@say Sign payloads, Add HMAC timestamp header
@say Disable stale, Pause dead URLs after repeated failures

## Quick snippet

@use code

```json
{
  "id": "evt_9021",
  "type": "invoice.paid",
  "createdAt": "2026-11-01T10:00:00Z"
}
```

@say Retry non-2xx webhook targets with exponential backoff and include a stable id for deduplication.

## The takeaway

@use words

Deliver partner webhooks with retries and event IDs

@say Keep design reliable outbound webhooks simple, repeatable, and verified in CI.
