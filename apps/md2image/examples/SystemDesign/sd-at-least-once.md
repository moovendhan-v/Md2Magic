---
app: md2image
version: 1
title: Why Exactly-Once Delivery Is Practically At-Least-Once
sizes: carousel
theme: light
accent: "#3e26c0"
background: corner
font: clean
---

# Why Exactly-Once Delivery Is Practically **At-Least-Once**

@use title
@label SystemDesign

Design idempotent consumers instead of trusting rare magic

## Key takeaways

@use cards
@background plain

- :gauge: Unique eventId: Store processed IDs or upsert cleanly
- :clock: DB unique key: Cheapest reliable dedup guardrail
- :refresh-cw: Test dupes: Send same event twice in integration tests

## Quick reference

@use code

```text
At-most-once:  fire & forget (can lose messages)
At-least-once: safe retries + idempotent consumer (standard)
Exact-once:    achieved by deduping at destination
```

## Action checklist

@use checklist
@background plain

- [x] Unique eventId checked
- [ ] DB unique key checked
- [ ] Test dupes checked

## Save this **SystemDesign** note

@use title
@background field

Design idempotent consumers instead of trusting rare magic

@button Bookmark for later

```caption
Distributed networks retry timeouts — expect duplicate deliveries and deduplicate cleanly.

Design idempotent consumers instead of trusting rare magic

#atleastonce #idempotency #messaging
```
