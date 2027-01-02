---
app: md2video
version: 1
title: SNS Subscription Filter Policies
format: wide
theme: light
accent: "#1f9326"
transition: sheet
voice: bm_george
music: none
---

# SNS Subscription Filter Policies

@use title

Deliver only relevant events to each SQS queue

@say Use SNS filter policies so downstream queues skip irrelevant events without waking Lambda.

## Key points to watch

@use cards

- :check: Pay less: Drop noise before invoking workers
- :circle-check: Attribute match: Filter on numeric or string tags
- :layers: Simpler code: Remove boilerplate if-checks inside workers

@say Pay less, Drop noise before invoking workers
@say Attribute match, Filter on numeric or string tags
@say Simpler code, Remove boilerplate if-checks inside workers

## Practical example

@use code

```json
{
  "eventType": ["order.paid", "order.refunded"]
}
```

@say Deliver only relevant events to each SQS queue

## Rollout checklist

@use checklist

- [x] Pay less verified in staging
- [ ] Attribute match verified in staging
- [ ] Simpler code verified in staging

@say Confirm pay less and attribute match before shipping.
