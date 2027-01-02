---
app: md2video
version: 1
title: Solve Read-After-Write Lag
format: wide
theme: dark
accent: "#7619e6"
transition: dip
voice: af_heart
music: none
---

# Solve Read-After-Write Lag

@use title

Route fresh mutations to the primary for a brief window

@say Prevent users from seeing stale saves on read replicas by pinning post-write reads to the primary.

## Key points to watch

@use cards

- :activity: Replica lag: Async replication trails by milliseconds
- :check: Pin briefly: Route user's own reads to primary
- :circle-check: Critical writes: Always verify auth and payments on primary

@say Replica lag, Async replication trails by milliseconds
@say Pin briefly, Route user's own reads to primary
@say Critical writes, Always verify auth and payments on primary

## Practical example

@use code

```ts
const target = req.session.lastWriteAt > Date.now() - 2000
  ? db.primary : db.replica;
```

@say Route fresh mutations to the primary for a brief window

## Rollout checklist

@use checklist

- [x] Replica lag verified in staging
- [ ] Pin briefly verified in staging
- [ ] Critical writes verified in staging

@say Confirm replica lag and pin briefly before shipping.
