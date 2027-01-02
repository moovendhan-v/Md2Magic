---
app: md2video
version: 1
title: DynamoDB TTL Auto Expiry
format: wide
theme: dark
accent: "#215dde"
transition: dip
voice: am_michael
music: none
---

# DynamoDB TTL Auto Expiry

@use title

Delete stale sessions and logs with zero write cost

@say Enable DynamoDB Time to Live on an epoch attribute so expired items purge automatically.

## Key points to watch

@use cards

- :activity: Unix seconds: Store epoch time in seconds, not ms
- :check: Zero WCU cost: Background deletes are free
- :circle-check: Filter reads: App checks expiry for strict freshness

@say Unix seconds, Store epoch time in seconds, not ms
@say Zero WCU cost, Background deletes are free
@say Filter reads, App checks expiry for strict freshness

## Practical example

@use code

```hcl
ttl {
  attribute_name = "expiresAt"
  enabled        = true
}
```

@say Delete stale sessions and logs with zero write cost

## Rollout checklist

@use checklist

- [x] Unix seconds verified in staging
- [ ] Zero WCU cost verified in staging
- [ ] Filter reads verified in staging

@say Confirm unix seconds and zero wcu cost before shipping.
