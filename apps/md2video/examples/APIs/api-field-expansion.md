---
app: md2video
version: 1
title: Trim Payloads with Optional Expand Params
format: wide
theme: dark
accent: "#ea8d3e"
transition: wipe
voice: af_heart
music: none
---

# Trim Payloads with Optional Expand Params

@use title

Let clients request nested relations only when needed

@say Support ?include=author to avoid both over-fetching giant blobs and chatty extra calls.

## Key points to watch

@use cards

- :refresh-cw: Allow-list values: Reject unknown include names
- :eye: Default lean: Return IDs unless expansion requested
- :tag: Batch load: Avoid N+1 queries behind includes

@say Allow-list values, Reject unknown include names
@say Default lean, Return IDs unless expansion requested
@say Batch load, Avoid N+1 queries behind includes

## Practical example

@use code

```http
GET /v1/orders/42?include=items,customer
```

@say Let clients request nested relations only when needed

## Rollout checklist

@use checklist

- [x] Allow-list values verified in staging
- [ ] Default lean verified in staging
- [ ] Batch load verified in staging

@say Confirm allow-list values and default lean before shipping.
