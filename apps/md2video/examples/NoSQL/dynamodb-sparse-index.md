---
app: md2video
version: 1
title: DynamoDB Sparse Global Indexes
format: wide
theme: dark
accent: "#4e7ae4"
transition: dip
voice: am_michael
music: none
---

# DynamoDB Sparse Global Indexes

@use title

Index only rare states like unpaid invoices cheaply

@say Include a GSI key attribute only on matching items so DynamoDB keeps the index tiny.

## Key points to watch

@use cards

- :gauge: Smaller GSI: Unmatched items consume zero index writes
- :clock: Delete on finish: Remove attribute once job completes
- :refresh-cw: Cheap admin view: Query only actionable records

@say Smaller GSI, Unmatched items consume zero index writes
@say Delete on finish, Remove attribute once job completes
@say Cheap admin view, Query only actionable records

## Practical example

@use code

```ts
// Only write pendingAt when status === 'PENDING'
const item = { PK, SK, ...(pending && { pendingAt: now }) };
```

@say Index only rare states like unpaid invoices cheaply

## Rollout checklist

@use checklist

- [x] Smaller GSI verified in staging
- [ ] Delete on finish verified in staging
- [ ] Cheap admin view verified in staging

@say Confirm smaller gsi and delete on finish before shipping.
