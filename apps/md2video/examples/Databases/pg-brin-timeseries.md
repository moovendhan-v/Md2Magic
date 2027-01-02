---
app: md2video
version: 1
title: Tiny Indexes for Logs with BRIN
format: wide
theme: dark
accent: "#47a1eb"
transition: wipe
voice: af_heart
music: none
---

# Tiny Indexes for Logs with BRIN

@use title

Shrink billion-row timestamp indexes by orders of magnitude

@say Use BRIN indexes on append-only time-series tables where physical row order matches timestamps.

## Key points to watch

@use cards

- :gauge: Tiny footprint: Stores min/max per block range
- :clock: Append-only only: Fails on randomly updated rows
- :refresh-cw: Fast inserts: Almost zero write overhead

@say Tiny footprint, Stores min/max per block range
@say Append-only only, Fails on randomly updated rows
@say Fast inserts, Almost zero write overhead

## Practical example

@use code

```sql
CREATE INDEX logs_ts_brin
ON audit_logs USING BRIN (created_at);
```

@say Shrink billion-row timestamp indexes by orders of magnitude

## Rollout checklist

@use checklist

- [x] Tiny footprint verified in staging
- [ ] Append-only only verified in staging
- [ ] Fast inserts verified in staging

@say Confirm tiny footprint and append-only only before shipping.
