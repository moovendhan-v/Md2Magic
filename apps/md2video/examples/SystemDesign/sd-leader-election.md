---
app: md2video
version: 1
title: Avoid Split Brain in Leader Election
format: wide
theme: dark
accent: "#d85aba"
transition: dip
voice: am_michael
music: none
---

# Avoid Split Brain in Leader Election

@use title

Use leases and fencing tokens for single-leader jobs

@say Ensure only one node acts as active leader at a time using monotonic fencing tokens on writes.

## Key points to watch

@use cards

- :gauge: Clock skew safe: Never rely on wall time alone
- :clock: TTL leases: Dead leaders yield automatically
- :refresh-cw: Managed first: Prefer Postgres/etcd/SQS over DIY

@say Clock skew safe, Never rely on wall time alone
@say TTL leases, Dead leaders yield automatically
@say Managed first, Prefer Postgres/etcd/SQS over DIY

## Practical example

@use code

```text
Worker writes with fencing token #42
Storage rejects stale leader's older token #41
```

@say Use leases and fencing tokens for single-leader jobs

## Rollout checklist

@use checklist

- [x] Clock skew safe verified in staging
- [ ] TTL leases verified in staging
- [ ] Managed first verified in staging

@say Confirm clock skew safe and ttl leases before shipping.
