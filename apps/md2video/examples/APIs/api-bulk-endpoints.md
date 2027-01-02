---
app: md2video
version: 1
title: Design Safe Bulk API Endpoints
format: wide
theme: dark
accent: "#43dbd4"
transition: dip
voice: af_heart
music: none
---

# Design Safe Bulk API Endpoints

@use title

Return per-item outcomes instead of failing the whole batch

@say Cap batch sizes strictly and respond with structured per-item success and error statuses.

## Key points to watch

@use cards

- :tag: Hard cap: Reject arrays over 100 items with 400
- :database: Partial status: Use 200 or 207 with clear per-item map
- :server: Idempotent keys: Let clients safely retry failed items

@say Hard cap, Reject arrays over 100 items with 400
@say Partial status, Use 200 or 207 with clear per-item map
@say Idempotent keys, Let clients safely retry failed items

## Practical example

@use code

```json
{
  "succeeded": ["id_1", "id_2"],
  "failed": [{ "id": "id_3", "reason": "Not found" }]
}
```

@say Return per-item outcomes instead of failing the whole batch

## Rollout checklist

@use checklist

- [x] Hard cap verified in staging
- [ ] Partial status verified in staging
- [ ] Idempotent keys verified in staging

@say Confirm hard cap and partial status before shipping.
